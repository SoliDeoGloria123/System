const express = require('express');
const router = express.Router();
const checkRole = require('../middleware/checkRole');

const {
    getCategories,
    getActiveCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
    reorderCategories,
    getCategoryStats,
} = require('../controllers/categoryController');

const { verifyToken } = require('../middleware/auth');


//Middleware de validacion
const { validateObjectId } = require('../middleware/errorHandler');
// Rutas públicas
router.get('/active', getActiveCategories);
router.get('/:id', validateObjectId('id'), getCategoryById);

// Rutas protegidas
router.get('/', verifyToken, getCategories);
router.get('/stats/all', verifyToken, checkRole(['admin', 'coordinador']), getCategoryStats);
router.post('/', verifyToken, checkRole(['admin', 'coordinador']), createCategory);
router.put('/:id', verifyToken, checkRole(['admin', 'coordinador']), validateObjectId('id'), updateCategory);
router.delete('/:id', verifyToken, checkRole(['admin']), validateObjectId('id'), deleteCategory);
router.patch('/:id/toggle-status', verifyToken, checkRole(['admin', 'coordinador']), validateObjectId('id'), toggleCategoryActive);
router.put('/reorder', verifyToken, checkRole(['admin', 'coordinador']), reorderCategories);


module.exports = router;
