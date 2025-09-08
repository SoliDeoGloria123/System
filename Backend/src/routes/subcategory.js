const express = require('express');
const router = express.Router();
const checkRole = require('../middleware/checkRole');

const {
    getSubcategories,
    getSubcategoriesByCategory,
    getActiveSubcategories,
    getSubCategoryById,
    createSubcategory,
    updateSubcategory,
    deleteSubcategory,
    toggleSubcategoryActive,
    reorderSubcategories,
    getSubcategoryStats
} = require('../controllers/subcategoryControllers');

const { verifyToken } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/errorHandler');

// Rutas públicas
router.get('/', getActiveSubcategories);
router.get('/category/:categoryId', validateObjectId('categoryId'), getSubcategoriesByCategory);
router.get('/:id', validateObjectId('id'), getSubCategoryById);

// Rutas protegidas
router.get('/stats/all', verifyToken, checkRole(['admin', 'coordinador']), getSubcategoryStats);
router.post('/', verifyToken, checkRole(['admin', 'coordinador']), createSubcategory);
router.put('/:id', verifyToken, checkRole(['admin', 'coordinador']), validateObjectId('id'), updateSubcategory);
router.delete('/:id', verifyToken, checkRole(['admin']), validateObjectId('id'), deleteSubcategory);
router.patch('/:id/toggle-status', verifyToken, checkRole(['admin', 'coordinador']), validateObjectId('id'), toggleSubcategoryActive);
router.post('/reorder', verifyToken, checkRole(['admin', 'coordinador']), reorderSubcategories);


module.exports = router;