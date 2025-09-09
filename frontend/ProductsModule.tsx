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
    Platform,
    PixelRatio,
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
    category?: {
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
    theme?: any;
    isDark?: boolean;
    responsiveStyles?: any;
    fonts?: any;
}

// Sistema responsivo
const { width, height } = Dimensions.get('window');

const getResponsiveLayout = () => {
    const scale = (size: number) => (width / 375) * size;
    const spacing = (size: number) => Math.round(scale(size));
    
    const device = {
        isPhone: width < 768,
        isTablet: width >= 768 && width < 1024,
        isDesktop: width >= 1024,
        isXSmall: width < 350,
        isSmall: width >= 350 && width < 500,
        isMedium: width >= 500 && width < 768,
        isLarge: width >= 768,
    };

    return {
        device,
        titleSize: scale(device.isPhone ? 20 : 24),
        subtitleSize: scale(device.isPhone ? 16 : 18),
        bodySize: scale(device.isPhone ? 14 : 16),
        captionSize: scale(device.isPhone ? 12 : 14),
        containerPadding: spacing(device.isPhone ? 12 : 20),
        cardPadding: spacing(device.isPhone ? 12 : 16),
        itemSpacing: spacing(8),
        headerHeight: scale(device.isPhone ? 60 : 70),
        cardMinHeight: scale(device.isPhone ? 140 : 160),
        buttonHeight: scale(device.isPhone ? 44 : 48),
        inputHeight: scale(device.isPhone ? 44 : 48),
        numColumns: device.isDesktop ? 3 : device.isTablet ? 2 : 1,
        modalWidth: device.isPhone ? width * 0.95 : device.isTablet ? width * 0.8 : 600,
    };
};

const ProductsModule: React.FC<ProductsModuleProps> = ({ 
    userRole, 
    onBack, 
    theme,
    isDark,
    responsiveStyles,
    fonts 
}) => {
    // Definir tema por defecto si no se proporciona
    const defaultTheme = {
        background: isDark ? '#0f172a' : '#f8fafc',
        surface: isDark ? '#1e293b' : '#ffffff',
        surfaceSecondary: isDark ? '#334155' : '#f1f5f9',
        primary: '#1b62fc',
        text: isDark ? '#f1f5f9' : '#1e293b',
        textSecondary: isDark ? '#94a3b8' : '#64748b',
        textMuted: isDark ? '#64748b' : '#94a3b8',
        border: isDark ? '#334155' : '#e2e8f0',
        cardBackground: isDark ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.9)',
        cardBorder: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    };

    const defaultFonts = {
        regular: Platform.select({ ios: 'System', android: 'Roboto', default: 'system' }),
        medium: Platform.select({ ios: 'System', android: 'Roboto-Medium', default: 'system' }),
        semiBold: Platform.select({ ios: 'System', android: 'Roboto', default: 'system' }),
        bold: Platform.select({ ios: 'System', android: 'Roboto-Bold', default: 'system' }),
        serifItalic: Platform.select({ ios: 'Times New Roman', android: 'serif', default: 'serif' }),
    };

    const currentTheme = theme || defaultTheme;
    const currentFonts = fonts || defaultFonts;

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: '',
        subcategory: '',
    });

    const layout = getResponsiveLayout();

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
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            Alert.alert('Error', 'Error de conexión al cargar productos');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProduct = async () => {
        if (!newProduct.name.trim() || !newProduct.price || !newProduct.stock) {
            Alert.alert('Error', 'Nombre, precio y stock son obligatorios');
            return;
        }

        try {
            const token = await storageService.getItem('token');
            const productData = {
                ...newProduct,
                price: parseFloat(newProduct.price),
                stock: parseInt(newProduct.stock),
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
                setNewProduct({
                    name: '',
                    description: '',
                    price: '',
                    stock: '',
                    category: '',
                    subcategory: '',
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

    return (
        <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
            {/* Header */}
            <View style={[
                styles.header,
                { 
                    backgroundColor: currentTheme.surface,
                    borderBottomColor: currentTheme.border,
                    paddingHorizontal: layout.containerPadding,
                    height: layout.headerHeight,
                }
            ]}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: currentTheme.surfaceSecondary }]}
                        onPress={onBack}
                    >
                        <Ionicons name="arrow-back" size={20} color={currentTheme.text} />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={[
                            styles.headerTitle,
                            { 
                                color: currentTheme.text,
                                fontSize: layout.titleSize,
                                fontFamily: currentFonts.semiBold,
                                fontWeight: '600',
                            }
                        ]}>
                            Gestión de{' '}
                            <Text style={[
                                styles.headerTitleItalic,
                                { 
                                    fontFamily: currentFonts.serifItalic,
                                    fontStyle: 'italic',
                                }
                            ]}>
                                Productos
                            </Text>
                        </Text>
                        <Text style={[
                            styles.headerSubtitle,
                            { 
                                color: currentTheme.textSecondary,
                                fontSize: layout.captionSize,
                                fontFamily: currentFonts.regular,
                            }
                        ]}>
                            Rol: {userRole === 'admin' ? 'Administrador' : 'Coordinador'}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[
                        styles.headerButton,
                        { backgroundColor: currentTheme.primary, height: layout.buttonHeight }
                    ]}
                    onPress={() => setShowCreateModal(true)}
                >
                    <Ionicons name="add" size={20} color="#fff" />
                    {layout.device.isLarge && (
                        <Text style={[styles.headerButtonText, { fontSize: layout.bodySize }]}>
                            Nuevo
                        </Text>
                    )}
                </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView 
                style={styles.content}
                contentContainerStyle={[
                    styles.contentContainer,
                    { padding: layout.containerPadding }
                ]}
                showsVerticalScrollIndicator={false}
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <Text style={[
                            styles.loadingText,
                            { 
                                color: currentTheme.textSecondary,
                                fontSize: layout.bodySize,
                                fontFamily: currentFonts.regular,
                            }
                        ]}>
                            Cargando productos...
                        </Text>
                    </View>
                ) : products.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cube-outline" size={64} color={currentTheme.textMuted} />
                        <Text style={[
                            styles.emptyTitle,
                            { 
                                color: currentTheme.text,
                                fontSize: layout.subtitleSize,
                                fontFamily: currentFonts.medium,
                            }
                        ]}>
                            No hay productos
                        </Text>
                        <Text style={[
                            styles.emptySubtitle,
                            { 
                                color: currentTheme.textSecondary,
                                fontSize: layout.bodySize,
                                fontFamily: currentFonts.regular,
                            }
                        ]}>
                            Crea el primer producto para comenzar
                        </Text>
                        <TouchableOpacity
                            style={[
                                styles.emptyButton, 
                                { 
                                    backgroundColor: currentTheme.primary,
                                    height: layout.buttonHeight,
                                }
                            ]}
                            onPress={() => setShowCreateModal(true)}
                        >
                            <Ionicons name="add" size={20} color="#fff" />
                            <Text style={[styles.emptyButtonText, { fontSize: layout.bodySize }]}>
                                Crear Producto
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.productsGrid}>
                        {products.map((product) => (
                            <View key={product._id} style={[
                                styles.productCard,
                                {
                                    backgroundColor: currentTheme.cardBackground,
                                    borderColor: currentTheme.cardBorder,
                                    padding: layout.cardPadding,
                                    minHeight: layout.cardMinHeight,
                                }
                            ]}>
                                <Text style={[
                                    styles.productName,
                                    { 
                                        color: currentTheme.text,
                                        fontSize: layout.subtitleSize,
                                        fontFamily: currentFonts.semiBold,
                                        fontWeight: '600',
                                    }
                                ]}>
                                    {product.name}
                                </Text>
                                <Text style={[
                                    styles.productPrice,
                                    { 
                                        color: currentTheme.primary,
                                        fontSize: layout.bodySize,
                                        fontFamily: currentFonts.semiBold,
                                    }
                                ]}>
                                    ${product.price?.toFixed(2) || '0.00'}
                                </Text>
                                <Text style={[
                                    styles.productStock,
                                    { 
                                        color: product.stock > 0 ? '#10b981' : '#ef4444',
                                        fontSize: layout.captionSize,
                                    }
                                ]}>
                                    Stock: {product.stock || 0}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Modal de creación simplificado */}
            <Modal visible={showCreateModal} animationType="fade" transparent>
                <View style={styles.modalOverlay}>
                    <View style={[
                        styles.modalContent,
                        { 
                            backgroundColor: currentTheme.surface,
                            borderColor: currentTheme.border,
                            width: layout.modalWidth,
                        }
                    ]}>
                        <View style={styles.modalHeader}>
                            <Text style={[
                                styles.modalTitle,
                                { 
                                    color: currentTheme.text,
                                    fontSize: layout.titleSize,
                                    fontFamily: currentFonts.semiBold,
                                }
                            ]}>
                                Nuevo Producto
                            </Text>
                            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                                <Ionicons name="close" size={24} color={currentTheme.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalBody}>
                            <TextInput
                                style={[styles.input, { 
                                    backgroundColor: currentTheme.background,
                                    borderColor: currentTheme.border,
                                    color: currentTheme.text,
                                }]}
                                placeholder="Nombre del producto"
                                placeholderTextColor={currentTheme.textMuted}
                                value={newProduct.name}
                                onChangeText={(text) => setNewProduct({ ...newProduct, name: text })}
                            />
                            
                            <TextInput
                                style={[styles.input, { 
                                    backgroundColor: currentTheme.background,
                                    borderColor: currentTheme.border,
                                    color: currentTheme.text,
                                }]}
                                placeholder="Precio"
                                placeholderTextColor={currentTheme.textMuted}
                                value={newProduct.price}
                                onChangeText={(text) => setNewProduct({ ...newProduct, price: text })}
                                keyboardType="numeric"
                            />
                            
                            <TextInput
                                style={[styles.input, { 
                                    backgroundColor: currentTheme.background,
                                    borderColor: currentTheme.border,
                                    color: currentTheme.text,
                                }]}
                                placeholder="Stock inicial"
                                placeholderTextColor={currentTheme.textMuted}
                                value={newProduct.stock}
                                onChangeText={(text) => setNewProduct({ ...newProduct, stock: text })}
                                keyboardType="numeric"
                            />
                        </View>
                        
                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setShowCreateModal(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity
                                style={[styles.modalButton, styles.saveButton]}
                                onPress={handleCreateProduct}
                            >
                                <Text style={styles.saveButtonText}>Crear</Text>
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
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontWeight: '600',
        marginBottom: 2,
    },
    headerTitleItalic: {
        fontStyle: 'italic',
    },
    headerSubtitle: {
        opacity: 0.7,
    },
    headerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        borderRadius: 8,
        gap: 8,
    },
    headerButtonText: {
        color: '#fff',
        fontWeight: '500',
    },
    content: {
        flex: 1,
    },
    contentContainer: {
        flexGrow: 1,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
    },
    loadingText: {
        textAlign: 'center',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
        gap: 16,
    },
    emptyTitle: {
        fontWeight: '500',
        textAlign: 'center',
    },
    emptySubtitle: {
        textAlign: 'center',
        marginBottom: 8,
    },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        gap: 8,
    },
    emptyButtonText: {
        color: '#fff',
        fontWeight: '500',
    },
    productsGrid: {
        gap: 16,
    },
    productCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    productName: {
        fontWeight: '600',
        marginBottom: 8,
    },
    productPrice: {
        fontWeight: '600',
        marginBottom: 4,
    },
    productStock: {
        fontSize: 12,
        fontWeight: '500',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        borderRadius: 12,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 8,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
    },
    modalTitle: {
        fontWeight: '600',
    },
    modalBody: {
        padding: 20,
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 16,
        fontSize: 16,
    },
    modalActions: {
        flexDirection: 'row',
        padding: 20,
        borderTopWidth: 1,
        gap: 12,
    },
    modalButton: {
        flex: 1,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
    },
    cancelButton: {
        backgroundColor: '#6b7280',
    },
    cancelButtonText: {
        color: '#fff',
        fontWeight: '500',
    },
    saveButton: {
        backgroundColor: '#1b62fc',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: '500',
    },
});

export default ProductsModule;
