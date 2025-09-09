const express = require('express');
const router = express.Router();

// Importar middlewares
const {
    verifyToken,
    verifyAdmin,
} = require('../middleware/auth');

// Modelos
const User = require('../models/User');
const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');
const Product = require('../models/Product');

// Dashboard general - Accesible para admin y coordinator
router.get('/dashboard', verifyToken, async (req, res) => {
    try {
        // Estadísticas básicas
        const totalCategories = await Category.countDocuments();
        const totalSubcategories = await Subcategory.countDocuments();
        const totalProducts = await Product.countDocuments();
          // Valor total del inventario
        const products = await Product.find();
        const totalProductValue = products.reduce((total, product) => {
            const stockQuantity = product.stock && typeof product.stock === 'object' 
                ? product.stock.quantity || 0 
                : product.stock || 0;
            return total + (product.price * stockQuantity);
        }, 0);

        // Productos con stock bajo (menos de 10 unidades)
        const lowStockProducts = await Product.find({
            $or: [
                { 'stock.quantity': { $lt: 10 } },
                { stock: { $lt: 10, $type: 'number' } }
            ]
        })
            .select('name stock')
            .limit(10);

        // Datos básicos del reporte
        let reportData = {
            totalCategories,
            totalSubcategories,
            totalProducts,
            totalProductValue,
            lowStockProducts
        };

        // Si es admin, agregar información de usuarios
        if (req.user.role === 'admin') {
            const totalUsers = await User.countDocuments();
            const usersByRole = await User.aggregate([
                { $group: { _id: '$role', count: { $sum: 1 } } }
            ]);

            const roleStats = {
                admin: 0,
                coordinator: 0
            };

            usersByRole.forEach(role => {
                if (role._id === 'admin') roleStats.admin = role.count;
                if (role._id === 'coordinator') roleStats.coordinator = role.count;
            });

            reportData.totalUsers = totalUsers;
            reportData.usersByRole = roleStats;
        }

        res.json({
            success: true,
            data: reportData
        });
    } catch (error) {
        console.error('Error en reporte dashboard:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar reporte'
        });
    }
});

// Reporte de inventario - Accesible para admin y coordinator
router.get('/inventory', verifyToken, async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
          // Valor total del inventario
        const products = await Product.find();
        const totalProductValue = products.reduce((total, product) => {
            const stockQuantity = product.stock && typeof product.stock === 'object' 
                ? product.stock.quantity || 0 
                : product.stock || 0;
            return total + (product.price * stockQuantity);
        }, 0);        // Productos por categoría
        const productsByCategory = await Product.aggregate([
            {
                $lookup: {
                    from: 'subcategories',
                    localField: 'subcategory',
                    foreignField: '_id',
                    as: 'subcategoryInfo'
                }
            },
            { $unwind: '$subcategoryInfo' },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'subcategoryInfo.category',
                    foreignField: '_id',
                    as: 'categoryInfo'
                }
            },
            { $unwind: '$categoryInfo' },
            {
                $addFields: {
                    stockQuantity: {
                        $cond: {
                            if: { $type: '$stock' },
                            then: {
                                $cond: {
                                    if: { $eq: [{ $type: '$stock' }, 'object'] },
                                    then: { $ifNull: ['$stock.quantity', 0] },
                                    else: { $ifNull: ['$stock', 0] }
                                }
                            },
                            else: 0
                        }
                    }
                }
            },
            {
                $group: {
                    _id: '$categoryInfo.name',
                    count: { $sum: 1 },
                    totalValue: { $sum: { $multiply: ['$price', '$stockQuantity'] } }
                }
            },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                totalProducts,
                totalProductValue,
                productsByCategory
            }
        });
    } catch (error) {
        console.error('Error en reporte inventario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar reporte de inventario'
        });
    }
});

// Reporte de usuarios - Solo admin
router.get('/users', verifyAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        
        const usersByRole = await User.aggregate([
            { $group: { _id: '$role', count: { $sum: 1 } } }
        ]);

        const roleStats = {
            admin: 0,
            coordinator: 0
        };

        usersByRole.forEach(role => {
            if (role._id === 'admin') roleStats.admin = role.count;
            if (role._id === 'coordinator') roleStats.coordinator = role.count;
        });

        // Usuarios activos vs inactivos
        const activeUsers = await User.countDocuments({ isActive: true });
        const inactiveUsers = totalUsers - activeUsers;

        res.json({
            success: true,
            data: {
                totalUsers,
                usersByRole: roleStats,
                activeUsers,
                inactiveUsers
            }
        });
    } catch (error) {
        console.error('Error en reporte usuarios:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar reporte de usuarios'
        });
    }
});

// Reporte de actividad - Mock data por ahora
router.get('/activity', verifyToken, async (req, res) => {
    try {
        // En una implementación real, tendrías una tabla de logs/actividad
        const mockActivity = [
            {
                action: 'Usuario admin creó producto "Laptop Dell"',
                date: new Date(Date.now() - 1000 * 60 * 30) // 30 minutos atrás
            },
            {
                action: 'Usuario coordinador actualizó categoría "Electrónicos"',
                date: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 horas atrás
            },
            {
                action: 'Usuario admin eliminó producto "Mouse viejo"',
                date: new Date(Date.now() - 1000 * 60 * 60 * 24) // 1 día atrás
            }
        ];

        res.json({
            success: true,
            data: {
                recentActivity: mockActivity
            }
        });
    } catch (error) {
        console.error('Error en reporte actividad:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar reporte de actividad'
        });
    }
});

module.exports = router;
