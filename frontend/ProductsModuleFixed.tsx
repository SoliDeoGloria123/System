import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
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
                        </View>
                    ))
                )}
            </ScrollView>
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
});

export default ProductsModule;
