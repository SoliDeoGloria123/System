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

interface ProductsModuleProps {
    userRole: string;
    onBack: () => void;
}

const ProductsModule: React.FC<ProductsModuleProps> = ({ userRole, onBack }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        stockQuantity: '',
    });

    useEffect(() => {
        fetchProducts();
    }, []);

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
            Alert.alert('Error', 'Error de conexión al cargar productos');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProduct = async () => {
        if (!newProduct.name.trim() || !newProduct.price.trim()) {
            Alert.alert('Error', 'Nombre y precio son obligatorios');
            return;
        }

        try {
            const token = await storageService.getItem('token');
            const productData = {
                name: newProduct.name.trim(),
                description: newProduct.description.trim(),
                price: parseFloat(newProduct.price),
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
            if (data.success) {
                Alert.alert('Éxito', 'Producto creado exitosamente');
                setShowCreateModal(false);
                setNewProduct({ name: '', description: '', price: '', stockQuantity: '' });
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
        // Solo admin puede eliminar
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
                    style={styles.addButton}
                    onPress={() => setShowCreateModal(true)}
                >
                    <Text style={styles.addButtonText}>+ Agregar Producto</Text>
                </TouchableOpacity>
                <Text style={styles.countText}>Total de productos: {products.length}</Text>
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
                                    <Text style={styles.buttonText}>Editar</Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity
                                    style={product.isActive ? styles.deactivateButton : styles.activateButton}
                                    onPress={() => handleToggleStatus(product._id, product.isActive)}
                                >
                                    <Text style={styles.buttonText}>
                                        {product.isActive ? 'Desactivar' : 'Activar'}
                                    </Text>
                                </TouchableOpacity>
                                
                                {userRole === 'admin' && (
                                    <TouchableOpacity
                                        style={styles.deleteButton}
                                        onPress={() => handleDeleteProduct(product._id, product.name)}
                                    >
                                        <Text style={styles.buttonText}>Eliminar</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Modal para crear producto */}
            <Modal visible={showCreateModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Crear Nuevo Producto</Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre del producto"
                            value={newProduct.name}
                            onChangeText={(text) => setNewProduct({ ...newProduct, name: text })}
                        />
                        
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descripción"
                            value={newProduct.description}
                            onChangeText={(text) => setNewProduct({ ...newProduct, description: text })}
                            multiline
                            numberOfLines={3}
                        />
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Precio"
                            value={newProduct.price}
                            onChangeText={(text) => setNewProduct({ ...newProduct, price: text })}
                            keyboardType="numeric"
                        />
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Stock inicial"
                            value={newProduct.stockQuantity}
                            onChangeText={(text) => setNewProduct({ ...newProduct, stockQuantity: text })}
                            keyboardType="numeric"
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => {
                                    setShowCreateModal(false);
                                    setNewProduct({ name: '', description: '', price: '', stockQuantity: '' });
                                }}
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveButton} onPress={handleCreateProduct}>
                                <Text style={styles.saveButtonText}>Crear</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal para editar producto */}
            <Modal visible={showEditModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Editar Producto</Text>
                        
                        {editingProduct && (
                            <>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Nombre del producto"
                                    value={editingProduct.name}
                                    onChangeText={(text) => setEditingProduct({ ...editingProduct, name: text })}
                                />
                                
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Descripción"
                                    value={editingProduct.description}
                                    onChangeText={(text) => setEditingProduct({ ...editingProduct, description: text })}
                                    multiline
                                    numberOfLines={3}
                                />
                                
                                <TextInput
                                    style={styles.input}
                                    placeholder="Precio"
                                    value={editingProduct.price.toString()}
                                    onChangeText={(text) => {
                                        const price = parseFloat(text) || 0;
                                        setEditingProduct({ ...editingProduct, price });
                                    }}
                                    keyboardType="numeric"
                                />
                                
                                <TextInput
                                    style={styles.input}
                                    placeholder="Stock"
                                    value={editingProduct.stock.quantity.toString()}
                                    onChangeText={(text) => {
                                        const quantity = parseInt(text) || 0;
                                        setEditingProduct({ 
                                            ...editingProduct, 
                                            stock: { ...editingProduct.stock, quantity }
                                        });
                                    }}
                                    keyboardType="numeric"
                                />

                                <View style={styles.modalActions}>
                                    <TouchableOpacity
                                        style={styles.cancelButton}
                                        onPress={() => {
                                            setShowEditModal(false);
                                            setEditingProduct(null);
                                        }}
                                    >
                                        <Text style={styles.cancelButtonText}>Cancelar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.saveButton} onPress={handleEditProduct}>
                                        <Text style={styles.saveButtonText}>Guardar</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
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
    addButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 5,
    },
    addButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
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
        marginBottom: 15,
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
        marginBottom: 8,
    },
    productDetails: {
        fontSize: 14,
        color: '#444',
        marginBottom: 3,
    },
    productCategory: {
        fontSize: 14,
        color: '#2196F3',
        marginBottom: 5,
        fontWeight: '500',
    },
    productStatus: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    productActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        flexWrap: 'wrap',
        gap: 8,
    },
    editButton: {
        backgroundColor: '#2196F3',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 5,
        minWidth: 70,
    },
    activateButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 5,
        minWidth: 70,
    },
    deactivateButton: {
        backgroundColor: '#FF9800',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 5,
        minWidth: 70,
    },
    deleteButton: {
        backgroundColor: '#f44336',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 5,
        minWidth: 70,
    },
    buttonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 20,
        width: '90%',
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        padding: 10,
        marginBottom: 15,
        fontSize: 16,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    cancelButton: {
        backgroundColor: '#999',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
        flex: 0.45,
    },
    cancelButtonText: {
        color: 'white',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    saveButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
        flex: 0.45,
    },
    saveButtonText: {
        color: 'white',
        textAlign: 'center',
        fontWeight: 'bold',
    },
});

export default ProductsModule;
