import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    TextInput,
    Modal,
} from 'react-native';
import { API_CONFIG } from './config/api';
import storageService from './SRC/services/storage-simple';

interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    stock: {
        quantity: number;
        minStock: number;
        trackStock: boolean;
    };
    category: {
        _id: string;
        name: string;
    };
    subcategory?: {
        _id: string;
        name: string;
    };
    isActive: boolean;
}

interface Category {
    _id: string;
    name: string;
    description: string;
    isActive: boolean;
}

interface Subcategory {
    _id: string;
    name: string;
    description: string;
    category: {
        _id: string;
        name: string;
    };
    isActive: boolean;
}

interface ProductsModuleProps {
    userRole: string;
    onBack: () => void;
}

const ProductsModule: React.FC<ProductsModuleProps> = ({ userRole, onBack }) => {    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [filteredSubcategories, setFilteredSubcategories] = useState<Subcategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        stockQuantity: '',
        categoryId: '',
        subcategoryId: '',
    });

    useEffect(() => {
        fetchProducts();
        fetchCategories();
        fetchSubcategories();
    }, []);

    useEffect(() => {
        // Filtrar subcategorías cuando cambia la categoría seleccionada
        if (newProduct.categoryId) {
            const filtered = subcategories.filter(sub => 
                (typeof sub.category === 'object' ? sub.category._id : sub.category) === newProduct.categoryId
            );
            setFilteredSubcategories(filtered);
            // Limpiar subcategoría si no es válida para la nueva categoría
            const isValidSubcategory = filtered.some(sub => sub._id === newProduct.subcategoryId);
            if (!isValidSubcategory) {
                setNewProduct(prev => ({ ...prev, subcategoryId: '' }));
            }
        } else {
            setFilteredSubcategories([]);
            setNewProduct(prev => ({ ...prev, subcategoryId: '' }));
        }
    }, [newProduct.categoryId, subcategories]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            
            if (!token) {
                Alert.alert('Error', 'No se ha autenticado al usuario');
                setLoading(false);
                return;
            }

            console.log('Fetching products with token...');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
            console.log('Products response:', data);
            
            if (data.success) {
                setProducts(data.data || []);
            } else {
                Alert.alert('Error', 'No se pudieron cargar los productos');
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            Alert.alert('Error', 'Error de conexión al cargar productos');        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.success) {
                setCategories(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchSubcategories = async () => {
        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.success) {
                setSubcategories(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching subcategories:', error);
        }
    };    const handleCreateProduct = async () => {
        if (!newProduct.name.trim() || !newProduct.price.trim()) {
            Alert.alert('Error', 'Nombre y precio son obligatorios');
            return;
        }

        if (!newProduct.categoryId) {
            Alert.alert('Error', 'La categoría es obligatoria');
            return;
        }

        if (!newProduct.subcategoryId) {
            Alert.alert('Error', 'La subcategoría es obligatoria');
            return;
        }

        try {
            const token = await storageService.getItem('token');
            const productData = {
                name: newProduct.name,
                description: newProduct.description,
                price: parseFloat(newProduct.price),
                category: newProduct.categoryId,
                subcategory: newProduct.subcategoryId,
                stock: {
                    quantity: parseInt(newProduct.stockQuantity) || 0,
                    minStock: 0,
                    trackStock: true
                },
            };

            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productData),
            });

            const data = await response.json();
            if (data.success) {                Alert.alert('Éxito', 'Producto creado exitosamente');
                setShowCreateModal(false);
                setNewProduct({ 
                    name: '', 
                    description: '', 
                    price: '', 
                    stockQuantity: '',
                    categoryId: '',
                    subcategoryId: ''
                });
                fetchProducts();
            } else {
                Alert.alert('Error', data.message || 'Error al crear el producto');
            }
        } catch (error) {
            console.error('Error creating product:', error);
            Alert.alert('Error', 'Error de conexión al crear el producto');
        }
    };

    const handleEditProduct = async () => {
        if (!editingProduct || !editingProduct.name.trim()) {
            Alert.alert('Error', 'El nombre del producto es obligatorio');
            return;
        }

        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${editingProduct._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: editingProduct.name,
                    description: editingProduct.description,
                    price: editingProduct.price,
                    stock: editingProduct.stock,
                }),
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Éxito', 'Producto actualizado exitosamente');
                setShowEditModal(false);
                setEditingProduct(null);
                fetchProducts();
            } else {
                Alert.alert('Error', data.message || 'Error al actualizar el producto');
            }
        } catch (error) {
            console.error('Error editing product:', error);
            Alert.alert('Error', 'Error de conexión al actualizar el producto');
        }
    };

    const handleDeleteProduct = async (productId: string, productName: string) => {
        if (userRole !== 'admin') {
            Alert.alert('Error', 'Solo los administradores pueden eliminar productos');
            return;
        }
        
        Alert.alert(
            'Confirmar eliminación',
            `¿Está seguro de que desea eliminar "${productName}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const token = await storageService.getItem('token');
                            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${productId}`, {
                                method: 'DELETE',
                                headers: {
                                    'Authorization': `Bearer ${token}`,
                                    'Content-Type': 'application/json',
                                },
                            });

                            const data = await response.json();
                            if (data.success) {
                                Alert.alert('Éxito', 'Producto eliminado exitosamente');
                                fetchProducts();
                            } else {
                                Alert.alert('Error', data.message || 'Error al eliminar el producto');
                            }
                        } catch (error) {
                            console.error('Error deleting product:', error);
                            Alert.alert('Error', 'Error de conexión al eliminar el producto');
                        }
                    }
                }
            ]
        );
    };

    const handleToggleStatus = async (productId: string, currentStatus: boolean) => {
        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${productId}/toggle-status`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Éxito', `Producto ${!currentStatus ? 'activado' : 'desactivado'}`);
                fetchProducts();
            } else {
                Alert.alert('Error', data.message || 'Error al cambiar estado');
            }
        } catch (error) {
            console.error('Error toggling product status:', error);
            Alert.alert('Error', 'Error de conexión al cambiar estado');
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={onBack}>
                        <Text style={styles.backButtonText}>← Volver</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Gestión de Productos</Text>
                </View>
                <View style={styles.loadingContainer}>
                    <Text>Cargando productos...</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Text style={styles.backButtonText}>← Volver</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Gestión de Productos</Text>
                <Text style={styles.subtitle}>Rol: {userRole}</Text>
            </View>

            <View style={styles.actionsContainer}>
                <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={() => fetchProducts()}
                >
                    <Text style={styles.refreshButtonText}>🔄 Actualizar</Text>
                </TouchableOpacity>
                <Text style={styles.countText}>Total de productos: {products.length}</Text>
                <TouchableOpacity
                    style={styles.createButton}
                    onPress={() => setShowCreateModal(true)}
                >
                    <Text style={styles.createButtonText}>➕ Crear Producto</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollContainer}>
                {products.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No hay productos disponibles</Text>
                        <Text style={styles.emptySubText}>Los productos aparecerán aquí cuando sean creados</Text>
                    </View>
                ) : (
                    products.map((product) => (
                        <View key={product._id} style={styles.productCard}>
                            <View style={styles.productInfo}>
                                <Text style={styles.productName}>{product.name}</Text>
                                <Text style={styles.productDescription}>
                                    {product.description || 'Sin descripción'}
                                </Text>
                                <Text style={styles.productDetails}>
                                    Precio: ${product.price || 0}
                                </Text>
                                <Text style={styles.productDetails}>
                                    Stock: {product.stock ? product.stock.quantity : 'No disponible'}
                                </Text>
                                <Text style={styles.productCategory}>
                                    Categoría: {product.category ? product.category.name : 'Sin categoría'}
                                    {product.subcategory && ` / ${product.subcategory.name}`}
                                </Text>
                                <Text style={styles.productStatus}>
                                    Estado: {product.isActive ? 'Activo' : 'Inactivo'}
                                </Text>
                            </View>
                            <View style={styles.productActions}>
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={() => {
                                        setEditingProduct(product);
                                        setShowEditModal(true);
                                    }}
                                >
                                    <Text style={styles.editButtonText}>✏️</Text>
                                </TouchableOpacity>
                                {userRole === 'admin' && (
                                    <TouchableOpacity
                                        style={styles.deleteButton}
                                        onPress={() => handleDeleteProduct(product._id, product.name)}
                                    >
                                        <Text style={styles.deleteButtonText}>🗑️</Text>
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity
                                    style={styles.toggleButton}
                                    onPress={() => handleToggleStatus(product._id, product.isActive)}
                                >
                                    <Text style={styles.toggleButtonText}>
                                        {product.isActive ? '⏸️' : '▶️'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            <Modal
                visible={showCreateModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowCreateModal(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Crear Producto</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre"
                            value={newProduct.name}
                            onChangeText={(text) => setNewProduct({ ...newProduct, name: text })}
                        />                        <TextInput
                            style={styles.input}
                            placeholder="Descripción"
                            value={newProduct.description}
                            onChangeText={(text) => setNewProduct({ ...newProduct, description: text })}
                        />
                        
                        {/* Selector de Categoría */}
                        <View style={styles.selectorContainer}>
                            <Text style={styles.selectorLabel}>Categoría *</Text>
                            <View style={styles.categoriesContainer}>
                                {categories.map((category) => (
                                    <TouchableOpacity
                                        key={category._id}
                                        style={[
                                            styles.categoryButton,
                                            newProduct.categoryId === category._id && styles.selectedCategoryButton
                                        ]}
                                        onPress={() => setNewProduct({ ...newProduct, categoryId: category._id, subcategoryId: '' })}
                                    >
                                        <Text style={[
                                            styles.categoryButtonText,
                                            newProduct.categoryId === category._id && styles.selectedCategoryButtonText
                                        ]}>
                                            {category.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Selector de Subcategoría */}
                        {newProduct.categoryId && (
                            <View style={styles.selectorContainer}>
                                <Text style={styles.selectorLabel}>Subcategoría *</Text>
                                <View style={styles.categoriesContainer}>
                                    {filteredSubcategories.map((subcategory) => (
                                        <TouchableOpacity
                                            key={subcategory._id}
                                            style={[
                                                styles.categoryButton,
                                                newProduct.subcategoryId === subcategory._id && styles.selectedCategoryButton
                                            ]}
                                            onPress={() => setNewProduct({ ...newProduct, subcategoryId: subcategory._id })}
                                        >
                                            <Text style={[
                                                styles.categoryButtonText,
                                                newProduct.subcategoryId === subcategory._id && styles.selectedCategoryButtonText
                                            ]}>
                                                {subcategory.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                                {filteredSubcategories.length === 0 && (
                                    <Text style={styles.noSubcategoriesText}>No hay subcategorías disponibles</Text>
                                )}
                            </View>
                        )}
                        <TextInput
                            style={styles.input}
                            placeholder="Precio"
                            value={newProduct.price}
                            onChangeText={(text) => setNewProduct({ ...newProduct, price: text })}
                            keyboardType="numeric"
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Cantidad en stock"
                            value={newProduct.stockQuantity}
                            onChangeText={(text) => setNewProduct({ ...newProduct, stockQuantity: text })}
                            keyboardType="numeric"
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={handleCreateProduct}
                            >
                                <Text style={styles.modalButtonText}>Crear</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalCancelButton]}
                                onPress={() => setShowCreateModal(false)}
                            >
                                <Text style={styles.modalButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={showEditModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowEditModal(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Editar Producto</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre"
                            value={editingProduct?.name}
                            onChangeText={(text) => setEditingProduct({ ...editingProduct, name: text } as Product)}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Descripción"
                            value={editingProduct?.description}
                            onChangeText={(text) => setEditingProduct({ ...editingProduct, description: text } as Product)}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Precio"
                            value={editingProduct?.price.toString()}
                            onChangeText={(text) => setEditingProduct({ ...editingProduct, price: parseFloat(text) } as Product)}
                            keyboardType="numeric"
                        />                        <TextInput
                            style={styles.input}
                            placeholder="Cantidad en stock"
                            value={editingProduct?.stock?.quantity?.toString() || ''}
                            onChangeText={(text) => {
                                if (editingProduct) {
                                    setEditingProduct({
                                        ...editingProduct,
                                        stock: { ...editingProduct.stock, quantity: parseInt(text) || 0 }
                                    } as Product);
                                }
                            }}
                            keyboardType="numeric"
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={handleEditProduct}
                            >
                                <Text style={styles.modalButtonText}>Guardar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalCancelButton]}
                                onPress={() => setShowEditModal(false)}
                            >
                                <Text style={styles.modalButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        backgroundColor: '#2196F3',
        padding: 20,
        paddingTop: 40,
    },
    backButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 5,
        alignSelf: 'flex-start',
        marginBottom: 10,
    },
    backButtonText: {
        color: 'white',
        fontSize: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    refreshButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 5,
    },
    refreshButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    createButton: {
        backgroundColor: '#2196F3',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 5,
    },
    createButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    countText: {
        fontSize: 14,
        color: '#666',
    },
    scrollContainer: {
        flex: 1,
        padding: 10,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 50,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#666',
        marginBottom: 10,
        textAlign: 'center',
    },
    emptySubText: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
    },
    productCard: {
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 15,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    productInfo: {
        flex: 1,
    },
    productName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#333',
    },
    productDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    productDetails: {
        fontSize: 14,
        color: '#444',
        marginBottom: 3,
    },
    productCategory: {
        fontSize: 14,
        color: '#2196F3',
        marginBottom: 3,
    },
    productStatus: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    productActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginTop: 10,
        gap: 5,
    },
    editButton: {
        backgroundColor: '#FFC107',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        minWidth: 40,
        alignItems: 'center',
    },
    editButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    deleteButton: {
        backgroundColor: '#F44336',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        minWidth: 40,
        alignItems: 'center',
    },
    deleteButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    toggleButton: {
        backgroundColor: '#2196F3',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        minWidth: 40,
        alignItems: 'center',
    },
    toggleButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        width: '80%',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        marginBottom: 10,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modalButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 5,
    },
    modalButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },    modalCancelButton: {
        backgroundColor: '#F44336',
    },
    
    // Estilos para selectores de categoría y subcategoría
    selectorContainer: {
        marginBottom: 15,
    },
    selectorLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    categoriesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryButton: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        margin: 2,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    selectedCategoryButton: {
        backgroundColor: '#2196F3',
        borderColor: '#2196F3',
    },
    categoryButtonText: {
        color: '#666',
        fontSize: 14,
        fontWeight: '500',
    },
    selectedCategoryButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    noSubcategoriesText: {
        color: '#666',
        fontStyle: 'italic',
        textAlign: 'center',
        padding: 10,
    },
});

export default ProductsModule;
