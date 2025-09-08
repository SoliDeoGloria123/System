const express = require('express');
const router = express.Router();
const checkRole = require('../middleware/checkRole');

const {
    getProducts,
    getActiveProducts,
    getProductsByCategories,
    getProductsBysubcategories,
    getFeaturedProducts,
    getProductById,
    getProductBySku,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductActive,
    updateProductStock,
    getProductStats,
    reorderProducts
} = require('../controllers/productControllers');

const { verifyToken } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/errorHandler');

// Rutas públicas
router.get('/active', getActiveProducts);
router.get('/featured', getFeaturedProducts);
router.get('/category/:categoryId', validateObjectId('categoryId'), getProductsByCategories);
router.get('/subcategory/:subcategoryId', validateObjectId('subcategoryId'), getProductsBysubcategories);
router.get('/sku/:sku', getProductBySku);
router.get('/:id', validateObjectId('id'), getProductById);

// Rutas protegidas
router.get('/', verifyToken, getProducts);
router.get('/stats/all', verifyToken, checkRole(['admin', 'coordinador']), getProductStats);
router.post('/', verifyToken, checkRole(['admin', 'coordinador']), createProduct);
router.put('/:id', verifyToken, checkRole(['admin', 'coordinador']), validateObjectId('id'), updateProduct);
router.delete('/:id', verifyToken, checkRole(['admin']), validateObjectId('id'), deleteProduct);
router.patch('/:id/toggle-status', verifyToken, checkRole(['admin', 'coordinador']), validateObjectId('id'), toggleProductActive);
router.patch('/:id/stock', verifyToken, checkRole(['admin', 'coordinador']), validateObjectId('id'), updateProductStock);
router.post('/reorder', verifyToken, checkRole(['admin', 'coordinador']), reorderProducts);

module.exports = router;