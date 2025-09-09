import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    TextInput,
    Alert,
    Modal,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_CONFIG } from './config/api';
import { storageService } from './SRC/services/storage';

interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    category?: { _id: string; name: string; };
    subcategory?: { _id: string; name: string; };
    isActive: boolean;
}

interface ProductsModuleProps {
    userRole: string;
    onBack: () => void;
    theme?: any;
    isDark?: boolean;
    responsiveStyles?: any;
    fonts?: any;
}

const { width } = Dimensions.get('window');

const ProductsModuleSimple: React.FC<ProductsModuleProps> = ({ 
    userRole, 
    onBack, 
    theme,
    isDark
}) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
    });

    const currentTheme = theme || {
        background: isDark ? '#0f172a' : '#f8fafc',
        surface: isDark ? '#1e293b80' : '#ffffff80',
        primary: '#3b82f6',
        text: isDark ? '#ffffff' : '#1e293b',
        textSecondary: isDark ? '#94a3b8' : '#64748b',
        border: isDark ? '#374151' : '#e2e8f0',
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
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
        if (!newProduct.name.trim() || !newProduct.price) {
            Alert.alert('Error', 'El nombre y precio son obligatorios');
            return;
        }

        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: newProduct.name,
                    description: newProduct.description,
                    price: parseFloat(newProduct.price),
                    stock: parseInt(newProduct.stock) || 0,
                }),
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Éxito', 'Producto creado exitosamente');
                setNewProduct({ name: '', description: '', price: '', stock: '' });
                setShowCreateModal(false);
                fetchProducts();
            } else {
                Alert.alert('Error', data.message || 'Error al crear producto');
            }
        } catch (error) {
            console.error('Error creating product:', error);
            Alert.alert('Error', 'Error de conexión');
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: currentTheme.surface, borderBottomColor: currentTheme.border }]}>
                <TouchableOpacity onPress={onBack}>
                    <Ionicons name="arrow-back" size={24} color={currentTheme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: currentTheme.text }]}>
                    Gestión de Productos
                </Text>
                <TouchableOpacity onPress={() => setShowCreateModal(true)}>
                    <Ionicons name="add" size={24} color={currentTheme.primary} />
                </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView style={styles.content}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <Text style={[styles.loadingText, { color: currentTheme.textSecondary }]}>
                            Cargando productos...
                        </Text>
                    </View>
                ) : (
                    <View style={styles.productsContainer}>
                        <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>
                            Productos ({products.length})
                        </Text>
                        
                        {products.length === 0 ? (
                            <View style={[styles.emptyContainer, { backgroundColor: currentTheme.surface }]}>
                                <Ionicons name="cube-outline" size={48} color={currentTheme.textSecondary} />
                                <Text style={[styles.emptyText, { color: currentTheme.textSecondary }]}>
                                    No hay productos registrados
                                </Text>
                            </View>
                        ) : (
                            products.map((product, index) => (
                                <View key={product._id || index} style={[
                                    styles.productCard,
                                    { backgroundColor: currentTheme.surface, borderColor: currentTheme.border }
                                ]}>
                                    <View style={styles.productHeader}>
                                        <Text style={[styles.productName, { color: currentTheme.text }]}>
                                            {product.name}
                                        </Text>
                                        <Text style={[styles.productPrice, { color: currentTheme.primary }]}>
                                            ${product.price?.toFixed(2) || '0.00'}
                                        </Text>
                                    </View>
                                    
                                    {product.description && (
                                        <Text style={[styles.productDescription, { color: currentTheme.textSecondary }]}>
                                            {product.description}
                                        </Text>
                                    )}
                                    
                                    <View style={styles.productFooter}>
                                        <Text style={[styles.productStock, { color: currentTheme.textSecondary }]}>
                                            Stock: {product.stock || 0}
                                        </Text>
                                        <View style={[
                                            styles.statusBadge, 
                                            { backgroundColor: product.isActive ? '#10b98120' : '#ef444420' }
                                        ]}>
                                            <Text style={[
                                                styles.statusText,
                                                { color: product.isActive ? '#10b981' : '#ef4444' }
                                            ]}>
                                                {product.isActive ? 'Activo' : 'Inactivo'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                )}
            </ScrollView>

            {/* Create Modal */}
            <Modal
                visible={showCreateModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCreateModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContainer, { backgroundColor: currentTheme.surface }]}>
                        <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
                            <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                                Nuevo Producto
                            </Text>
                            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                                <Ionicons name="close" size={24} color={currentTheme.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalContent}>
                            <View style={styles.inputGroup}>
                                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Nombre *</Text>
                                <TextInput
                                    style={[styles.input, { 
                                        backgroundColor: currentTheme.background, 
                                        borderColor: currentTheme.border,
                                        color: currentTheme.text
                                    }]}
                                    value={newProduct.name}
                                    onChangeText={(text) => setNewProduct({...newProduct, name: text})}
                                    placeholder="Nombre del producto"
                                    placeholderTextColor={currentTheme.textSecondary}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Descripción</Text>
                                <TextInput
                                    style={[styles.input, styles.textArea, { 
                                        backgroundColor: currentTheme.background, 
                                        borderColor: currentTheme.border,
                                        color: currentTheme.text
                                    }]}
                                    value={newProduct.description}
                                    onChangeText={(text) => setNewProduct({...newProduct, description: text})}
                                    placeholder="Descripción del producto"
                                    placeholderTextColor={currentTheme.textSecondary}
                                    multiline={true}
                                    numberOfLines={3}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Precio *</Text>
                                <TextInput
                                    style={[styles.input, { 
                                        backgroundColor: currentTheme.background, 
                                        borderColor: currentTheme.border,
                                        color: currentTheme.text
                                    }]}
                                    value={newProduct.price}
                                    onChangeText={(text) => setNewProduct({...newProduct, price: text})}
                                    placeholder="0.00"
                                    placeholderTextColor={currentTheme.textSecondary}
                                    keyboardType="numeric"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Stock Inicial</Text>
                                <TextInput
                                    style={[styles.input, { 
                                        backgroundColor: currentTheme.background, 
                                        borderColor: currentTheme.border,
                                        color: currentTheme.text
                                    }]}
                                    value={newProduct.stock}
                                    onChangeText={(text) => setNewProduct({...newProduct, stock: text})}
                                    placeholder="0"
                                    placeholderTextColor={currentTheme.textSecondary}
                                    keyboardType="numeric"
                                />
                            </View>
                        </ScrollView>

                        <View style={[styles.modalFooter, { borderTopColor: currentTheme.border }]}>
                            <TouchableOpacity
                                style={[styles.cancelButton, { backgroundColor: currentTheme.background }]}
                                onPress={() => setShowCreateModal(false)}
                            >
                                <Text style={[styles.cancelButtonText, { color: currentTheme.textSecondary }]}>
                                    Cancelar
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.createButton, { backgroundColor: currentTheme.primary }]}
                                onPress={handleCreateProduct}
                            >
                                <Text style={styles.createButtonText}>Crear Producto</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 20, fontWeight: '600' },
    content: { flex: 1 },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    loadingText: { fontSize: 16 },
    productsContainer: { padding: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 16 },
    emptyContainer: {
        alignItems: 'center',
        padding: 40,
        borderRadius: 12,
        borderWidth: 1,
        borderStyle: 'dashed',
    },
    emptyText: { fontSize: 16, marginTop: 16, textAlign: 'center' },
    productCard: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
    },
    productHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    productName: { fontSize: 16, fontWeight: '600', flex: 1 },
    productPrice: { fontSize: 16, fontWeight: '700' },
    productDescription: { fontSize: 14, marginBottom: 12, lineHeight: 20 },
    productFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    productStock: { fontSize: 12 },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
    statusText: { fontSize: 12, fontWeight: '500' },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContainer: {
        borderRadius: 12,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
    },
    modalTitle: { fontSize: 18, fontWeight: '600' },
    modalContent: { padding: 20 },
    inputGroup: { marginBottom: 16 },
    inputLabel: { fontSize: 14, fontWeight: '500', marginBottom: 8 },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
    },
    textArea: { height: 80, textAlignVertical: 'top' },
    modalFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 20,
        borderTopWidth: 1,
    },
    cancelButton: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginRight: 10,
    },
    cancelButtonText: { fontSize: 16, fontWeight: '500' },
    createButton: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginLeft: 10,
    },
    createButtonText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});

export default ProductsModuleSimple;
