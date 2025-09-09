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
    StatusBar,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ShaderBackground from './components/ShaderBackground';
import ModernCard from './components/ModernCard';
import ModernBadge from './components/ModernBadge';
import ModernButton from './components/ModernButton';
import { Ionicons } from '@expo/vector-icons';
import { API_CONFIG } from './config/api';
import { storageService } from './SRC/services/storage';

const { width, height } = Dimensions.get('window');

interface Product {
    _id: string;
    name: string;
    description: string;
    sku: string;
    price: {
        cost: number;
        sale: number;
        discount?: number;
    };
    categoryId: string;
    subcategoryId: string;
    inventory: {
        currentStock: number;
        minimumStock: number;
        maximumStock: number;
        location?: string;
    };
    specifications: {
        weight?: number;
        dimensions?: {
            length: number;
            width: number;
            height: number;
        };
        color?: string;
        material?: string;
        brand?: string;
        model?: string;
    };
    images: string[];
    tags: string[];
    status: 'active' | 'inactive' | 'discontinued';
    isVisible: boolean;
    createdAt: string;
    updatedAt: string;
    categoryName?: string;
    subcategoryName?: string;
}

interface Category {
    _id: string;
    name: string;
}

interface Subcategory {
    _id: string;
    name: string;
    categoryId: string;
}

interface ModernProductsModuleProps {
    userRole: 'admin' | 'coordinador';
    onBack: () => void;
}

// Modern Header Component
const ModernHeader: React.FC<{
    onBack: () => void;
    onAdd: () => void;
    userRole: string;
    productsCount: number;
}> = ({ onBack, onAdd, userRole, productsCount }) => {
    const { colors, isDark, toggleTheme } = useTheme();

    return (
        <View style={styles.modernHeader}>
            <View style={styles.headerContent}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity 
                        style={styles.backButton}
                        onPress={onBack}
                    >
                        <Ionicons name="chevron-back" size={24} color="white" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>
                            Gestión de{' '}
                            <Text style={styles.headerTitleHighlight}>Productos</Text>
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            {productsCount} productos en inventario
                        </Text>
                    </View>
                </View>
                
                <View style={styles.headerRight}>
                    <TouchableOpacity 
                        style={styles.themeToggle}
                        onPress={toggleTheme}
                    >
                        <Ionicons 
                            name={isDark ? "sunny" : "moon"} 
                            size={20} 
                            color="white" 
                        />
                    </TouchableOpacity>
                    
                    <ModernButton
                        variant="default"
                        size="sm"
                        onPress={onAdd}
                        style={styles.addButton}
                    >
                        <View style={styles.addButtonContent}>
                            <Ionicons name="add" size={20} color="#1b62fc" />
                            <Text style={styles.addButtonText}>Nuevo Producto</Text>
                        </View>
                    </ModernButton>
                </View>
            </View>
        </View>
    );
};

// Modern Product Card Component
const ModernProductCard: React.FC<{
    product: Product;
    onEdit: (product: Product) => void;
    onDelete?: (productId: string) => void;
    onToggleStatus: (productId: string, currentStatus: string) => void;
    userRole: string;
}> = ({ product, onEdit, onDelete, onToggleStatus, userRole }) => {
    const { colors } = useTheme();

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'active': return 'success';
            case 'inactive': return 'warning';
            case 'discontinued': return 'error';
            default: return 'default';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'active': return 'ACTIVO';
            case 'inactive': return 'INACTIVO';
            case 'discontinued': return 'DESCONTINUADO';
            default: return 'DESCONOCIDO';
        }
    };

    const getStockStatus = (current: number, minimum: number) => {
        if (current === 0) return { variant: 'error', text: 'SIN STOCK', color: '#ef4444' };
        if (current <= minimum) return { variant: 'warning', text: 'STOCK BAJO', color: '#f59e0b' };
        return { variant: 'success', text: 'STOCK OK', color: '#10b981' };
    };

    const stockStatus = getStockStatus(product.inventory.currentStock, product.inventory.minimumStock);

    return (
        <ModernCard variant="glass" style={styles.productCard}>
            {/* Product Header */}
            <View style={styles.cardHeader}>
                <View style={styles.productInfo}>
                    <View style={styles.productTitleRow}>
                        <Text style={styles.productName} numberOfLines={2}>
                            {product.name}
                        </Text>
                        <ModernBadge variant={getStatusVariant(product.status)} size="sm">
                            {getStatusText(product.status)}
                        </ModernBadge>
                    </View>
                    <Text style={styles.productSku}>SKU: {product.sku}</Text>
                    <Text style={styles.productDescription} numberOfLines={3}>
                        {product.description || 'Sin descripción'}
                    </Text>
                </View>
            </View>
            
            {/* Product Details Grid */}
            <View style={styles.productDetails}>
                <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                        <Ionicons name="folder" size={14} color="#1b62fc" />
                        <Text style={styles.detailLabel}>
                            {product.categoryName || 'Sin categoría'}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="folder-open" size={14} color="#6366f1" />
                        <Text style={styles.detailLabel}>
                            {product.subcategoryName || 'Sin subcategoría'}
                        </Text>
                    </View>
                </View>
                
                <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                        <Ionicons name="cash" size={14} color="#10b981" />
                        <Text style={styles.detailLabel}>
                            Costo: ${product.price.cost.toLocaleString()}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="card" size={14} color="#f59e0b" />
                        <Text style={styles.detailLabel}>
                            Venta: ${product.price.sale.toLocaleString()}
                        </Text>
                    </View>
                </View>
            </View>
            
            {/* Stock Information */}
            <View style={styles.stockSection}>
                <View style={styles.stockInfo}>
                    <View style={[styles.stockIndicator, { backgroundColor: stockStatus.color }]} />
                    <Text style={styles.stockText}>
                        Stock: {product.inventory.currentStock} unidades
                    </Text>
                    <ModernBadge variant={stockStatus.variant as any} size="sm">
                        {stockStatus.text}
                    </ModernBadge>
                </View>
                
                <View style={styles.stockDetails}>
                    <Text style={styles.stockDetail}>
                        Mín: {product.inventory.minimumStock}
                    </Text>
                    <Text style={styles.stockDetail}>
                        Máx: {product.inventory.maximumStock}
                    </Text>
                    {product.inventory.location && (
                        <Text style={styles.stockDetail}>
                            📍 {product.inventory.location}
                        </Text>
                    )}
                </View>
            </View>
            
            {/* Action Buttons */}
            <View style={styles.cardActions}>
                <ModernButton
                    variant="outline"
                    size="sm"
                    onPress={() => onEdit(product)}
                    style={styles.actionButton}
                >
                    <Ionicons name="pencil" size={16} color="white" />
                </ModernButton>
                
                <ModernButton
                    variant="outline"
                    size="sm"
                    onPress={() => onToggleStatus(product._id, product.status)}
                    style={styles.toggleButton}
                >
                    <Ionicons 
                        name={product.status === 'active' ? "pause" : "play"} 
                        size={16} 
                        color={product.status === 'active' ? "#f59e0b" : "#10b981"} 
                    />
                </ModernButton>
                
                {userRole === 'admin' && onDelete && (
                    <ModernButton
                        variant="outline"
                        size="sm"
                        onPress={() => onDelete(product._id)}
                        style={styles.deleteButton}
                    >
                        <Ionicons name="trash" size={16} color="#ef4444" />
                    </ModernButton>
                )}
            </View>
        </ModernCard>
    );
};

// Modern Product Modal (Create/Edit)
const ModernProductModal: React.FC<{
    visible: boolean;
    onClose: () => void;
    onSave: (productData: any) => void;
    editingProduct?: Product | null;
    categories: Category[];
    subcategories: Subcategory[];
    loading: boolean;
}> = ({ visible, onClose, onSave, editingProduct, categories, subcategories, loading }) => {
    const { colors } = useTheme();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        categoryId: '',
        subcategoryId: '',
        price: {
            cost: '',
            sale: '',
            discount: '',
        },
        inventory: {
            currentStock: '',
            minimumStock: '',
            maximumStock: '',
            location: '',
        },
        specifications: {
            brand: '',
            model: '',
            color: '',
            weight: '',
        },
        tags: '',
    });

    useEffect(() => {
        if (editingProduct) {
            setFormData({
                name: editingProduct.name,
                description: editingProduct.description,
                categoryId: editingProduct.categoryId,
                subcategoryId: editingProduct.subcategoryId,
                price: {
                    cost: editingProduct.price.cost.toString(),
                    sale: editingProduct.price.sale.toString(),
                    discount: editingProduct.price.discount?.toString() || '',
                },
                inventory: {
                    currentStock: editingProduct.inventory.currentStock.toString(),
                    minimumStock: editingProduct.inventory.minimumStock.toString(),
                    maximumStock: editingProduct.inventory.maximumStock.toString(),
                    location: editingProduct.inventory.location || '',
                },
                specifications: {
                    brand: editingProduct.specifications.brand || '',
                    model: editingProduct.specifications.model || '',
                    color: editingProduct.specifications.color || '',
                    weight: editingProduct.specifications.weight?.toString() || '',
                },
                tags: editingProduct.tags.join(', '),
            });
        } else {
            setFormData({
                name: '',
                description: '',
                categoryId: '',
                subcategoryId: '',
                price: { cost: '', sale: '', discount: '' },
                inventory: { currentStock: '', minimumStock: '', maximumStock: '', location: '' },
                specifications: { brand: '', model: '', color: '', weight: '' },
                tags: '',
            });
        }
    }, [editingProduct, visible]);

    const handleSave = () => {
        if (!formData.name.trim()) {
            Alert.alert('Error', 'El nombre del producto es requerido');
            return;
        }
        if (!formData.categoryId) {
            Alert.alert('Error', 'La categoría es requerida');
            return;
        }
        if (!formData.price.cost || !formData.price.sale) {
            Alert.alert('Error', 'Los precios de costo y venta son requeridos');
            return;
        }

        const processedData = {
            ...formData,
            price: {
                cost: parseFloat(formData.price.cost) || 0,
                sale: parseFloat(formData.price.sale) || 0,
                discount: parseFloat(formData.price.discount) || 0,
            },
            inventory: {
                currentStock: parseInt(formData.inventory.currentStock) || 0,
                minimumStock: parseInt(formData.inventory.minimumStock) || 0,
                maximumStock: parseInt(formData.inventory.maximumStock) || 100,
                location: formData.inventory.location,
            },
            specifications: {
                brand: formData.specifications.brand || '',
                model: formData.specifications.model || '',
                color: formData.specifications.color || '',
                weight: formData.specifications.weight ? parseFloat(formData.specifications.weight) || 0 : 0,
            },
            tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        };

        onSave(processedData);
    };

    const filteredSubcategories = subcategories.filter(sub => sub.categoryId === formData.categoryId);

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <ScrollView 
                    style={styles.modalScrollView}
                    contentContainerStyle={styles.modalContainer}
                    showsVerticalScrollIndicator={false}
                >
                    <ModernCard variant="default" style={styles.modalCard}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingProduct ? 'Editar' : 'Nuevo'}{' '}
                                <Text style={styles.modalTitleHighlight}>Producto</Text>
                            </Text>
                            <TouchableOpacity 
                                style={styles.modalCloseButton}
                                onPress={onClose}
                            >
                                <Ionicons name="close" size={24} color="white" />
                            </TouchableOpacity>
                        </View>
                        
                        {/* Modal Form */}
                        <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
                            {/* Basic Information */}
                            <Text style={styles.sectionTitle}>
                                Información <Text style={styles.sectionTitleHighlight}>Básica</Text>
                            </Text>
                            
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>
                                    Nombre del <Text style={styles.formLabelHighlight}>Producto</Text>
                                </Text>
                                <TextInput
                                    style={styles.modernInput}
                                    placeholder="Ej: iPhone 15 Pro Max"
                                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                    value={formData.name}
                                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                                />
                            </View>
                            
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>
                                    <Text style={styles.formLabelHighlight}>Descripción</Text>
                                </Text>
                                <TextInput
                                    style={[styles.modernInput, styles.textAreaInput]}
                                    placeholder="Descripción detallada del producto..."
                                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                    value={formData.description}
                                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                                    multiline
                                    numberOfLines={3}
                                />
                            </View>
                            
                            {/* Category Selection */}
                            <Text style={styles.sectionTitle}>
                                <Text style={styles.sectionTitleHighlight}>Categorización</Text>
                            </Text>
                            
                            <View style={styles.formRow}>
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        <Text style={styles.formLabelHighlight}>Categoría</Text>
                                    </Text>
                                    <View style={styles.pickerContainer}>
                                        <Picker
                                            selectedValue={formData.categoryId}
                                            onValueChange={(value: string) => setFormData({ 
                                                ...formData, 
                                                categoryId: value,
                                                subcategoryId: '' // Reset subcategory when category changes
                                            })}
                                            style={styles.modernPicker}
                                        >
                                            <Picker.Item label="Seleccionar categoría" value="" />
                                            {categories.map(cat => (
                                                <Picker.Item key={cat._id} label={cat.name} value={cat._id} />
                                            ))}
                                        </Picker>
                                    </View>
                                </View>
                                
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        <Text style={styles.formLabelHighlight}>Subcategoría</Text>
                                    </Text>
                                    <View style={styles.pickerContainer}>
                                        <Picker
                                            selectedValue={formData.subcategoryId}
                                            onValueChange={(value: string) => setFormData({ ...formData, subcategoryId: value })}
                                            style={styles.modernPicker}
                                            enabled={formData.categoryId !== ''}
                                        >
                                            <Picker.Item label="Seleccionar subcategoría" value="" />
                                            {filteredSubcategories.map(sub => (
                                                <Picker.Item key={sub._id} label={sub.name} value={sub._id} />
                                            ))}
                                        </Picker>
                                    </View>
                                </View>
                            </View>
                            
                            {/* Pricing */}
                            <Text style={styles.sectionTitle}>
                                <Text style={styles.sectionTitleHighlight}>Precios</Text>
                            </Text>
                            
                            <View style={styles.formRow}>
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        Precio de <Text style={styles.formLabelHighlight}>Costo</Text>
                                    </Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="0.00"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.price.cost}
                                        onChangeText={(text) => setFormData({ 
                                            ...formData, 
                                            price: { ...formData.price, cost: text }
                                        })}
                                        keyboardType="numeric"
                                    />
                                </View>
                                
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        Precio de <Text style={styles.formLabelHighlight}>Venta</Text>
                                    </Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="0.00"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.price.sale}
                                        onChangeText={(text) => setFormData({ 
                                            ...formData, 
                                            price: { ...formData.price, sale: text }
                                        })}
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>
                            
                            {/* Inventory */}
                            <Text style={styles.sectionTitle}>
                                <Text style={styles.sectionTitleHighlight}>Inventario</Text>
                            </Text>
                            
                            <View style={styles.formRow}>
                                <View style={styles.formColumnThird}>
                                    <Text style={styles.formLabel}>Stock Actual</Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="0"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.inventory.currentStock}
                                        onChangeText={(text) => setFormData({ 
                                            ...formData, 
                                            inventory: { ...formData.inventory, currentStock: text }
                                        })}
                                        keyboardType="numeric"
                                    />
                                </View>
                                
                                <View style={styles.formColumnThird}>
                                    <Text style={styles.formLabel}>Stock Mín</Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="0"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.inventory.minimumStock}
                                        onChangeText={(text) => setFormData({ 
                                            ...formData, 
                                            inventory: { ...formData.inventory, minimumStock: text }
                                        })}
                                        keyboardType="numeric"
                                    />
                                </View>
                                
                                <View style={styles.formColumnThird}>
                                    <Text style={styles.formLabel}>Stock Máx</Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="100"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.inventory.maximumStock}
                                        onChangeText={(text) => setFormData({ 
                                            ...formData, 
                                            inventory: { ...formData.inventory, maximumStock: text }
                                        })}
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>
                        </ScrollView>
                        
                        {/* Modal Actions */}
                        <View style={styles.modalActions}>
                            <ModernButton
                                variant="outline"
                                size="lg"
                                onPress={onClose}
                                style={styles.modalCancelButton}
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </ModernButton>
                            
                            <ModernButton
                                variant="default"
                                size="lg"
                                onPress={handleSave}
                                disabled={loading}
                                style={styles.modalSaveButton}
                            >
                                <Text style={styles.saveButtonText}>
                                    {editingProduct ? 'Actualizar' : 'Crear'} Producto
                                </Text>
                            </ModernButton>
                        </View>
                    </ModernCard>
                </ScrollView>
            </View>
        </Modal>
    );
};

// Main Modern Products Module
const ModernProductsModuleContent: React.FC<ModernProductsModuleProps> = ({
    userRole,
    onBack
}) => {
    const { colors } = useTheme();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive' | 'low_stock'>('all');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        await Promise.all([
            fetchProducts(),
            fetchCategories(),
            fetchSubcategories()
        ]);
    };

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

            if (response.ok) {
                const data = await response.json();
                console.log('Products data received:', data);
                setProducts(Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : []);
            } else {
                console.error('Failed to fetch products:', response.status, response.statusText);
                Alert.alert('Error', 'No se pudieron cargar los productos');
            }
        } catch (error: any) {
            console.error('Error fetching products:', error);
            Alert.alert('Error', `Error de conexión: ${error.message || 'Desconocido'}`);
        } finally {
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

            if (response.ok) {
                const data = await response.json();
                setCategories(data.data || data);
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

            if (response.ok) {
                const data = await response.json();
                setSubcategories(data.data || data);
            }
        } catch (error) {
            console.error('Error fetching subcategories:', error);
        }
    };

    const handleCreateProduct = async (productData: any) => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productData),
            });

            if (response.ok) {
                Alert.alert('Éxito', 'Producto creado correctamente');
                setShowCreateModal(false);
                fetchProducts();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo crear el producto');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error creating product:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditProduct = async (productData: any) => {
        if (!editingProduct) return;
        
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(
                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${editingProduct._id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(productData),
                }
            );

            if (response.ok) {
                Alert.alert('Éxito', 'Producto actualizado correctamente');
                setShowEditModal(false);
                setEditingProduct(null);
                fetchProducts();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo actualizar el producto');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error updating product:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProduct = async (productId: string) => {
        if (userRole !== 'admin') {
            Alert.alert('Sin Permisos', 'Solo los administradores pueden eliminar productos');
            return;
        }

        Alert.alert(
            'Confirmar Eliminación',
            '¿Estás seguro que deseas eliminar este producto? Esta acción no se puede deshacer.',
            [
                { text: 'Cancelar', style: 'cancel' },
                { 
                    text: 'Eliminar', 
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setLoading(true);
                            const token = await storageService.getItem('token');
                            const response = await fetch(
                                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${productId}`,
                                {
                                    method: 'DELETE',
                                    headers: {
                                        'Authorization': `Bearer ${token}`,
                                    },
                                }
                            );

                            if (response.ok) {
                                Alert.alert('Éxito', 'Producto eliminado correctamente');
                                fetchProducts();
                            } else {
                                const errorData = await response.json();
                                Alert.alert('Error', errorData.message || 'No se pudo eliminar el producto');
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Error de conexión');
                            console.error('Error deleting product:', error);
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const handleToggleStatus = async (productId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(
                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${productId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ status: newStatus }),
                }
            );

            if (response.ok) {
                Alert.alert('Éxito', `Producto ${newStatus === 'active' ? 'activado' : 'desactivado'} correctamente`);
                fetchProducts();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo cambiar el estado');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error toggling product status:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter products based on search and active filter
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.sku.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesFilter = (() => {
            switch (activeFilter) {
                case 'all': return true;
                case 'active': return product.status === 'active';
                case 'inactive': return product.status === 'inactive' || product.status === 'discontinued';
                case 'low_stock': return product.inventory.currentStock <= product.inventory.minimumStock;
                default: return true;
            }
        })();
        
        return matchesSearch && matchesFilter;
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            
            {/* Shader Background */}
            <ShaderBackground />
            
            <SafeAreaView style={styles.safeArea}>
                {/* Modern Header */}
                <ModernHeader
                    onBack={onBack}
                    onAdd={() => setShowCreateModal(true)}
                    userRole={userRole}
                    productsCount={products.length}
                />
                
                {/* Search and Filters */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color="rgba(255, 255, 255, 0.6)" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar productos..."
                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                    
                    <ScrollView 
                        horizontal 
                        style={styles.filterButtons}
                        showsHorizontalScrollIndicator={false}
                    >
                        <TouchableOpacity
                            style={[styles.filterButton, activeFilter === 'all' && styles.filterButtonActive]}
                            onPress={() => setActiveFilter('all')}
                        >
                            <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
                                Todos
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.filterButton, activeFilter === 'active' && styles.filterButtonActive]}
                            onPress={() => setActiveFilter('active')}
                        >
                            <Text style={[styles.filterText, activeFilter === 'active' && styles.filterTextActive]}>
                                Activos
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.filterButton, activeFilter === 'inactive' && styles.filterButtonActive]}
                            onPress={() => setActiveFilter('inactive')}
                        >
                            <Text style={[styles.filterText, activeFilter === 'inactive' && styles.filterTextActive]}>
                                Inactivos
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.filterButton, activeFilter === 'low_stock' && styles.filterButtonActive]}
                            onPress={() => setActiveFilter('low_stock')}
                        >
                            <Text style={[styles.filterText, activeFilter === 'low_stock' && styles.filterTextActive]}>
                                Stock Bajo
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
                
                {/* Products List */}
                <ScrollView 
                    style={styles.productsList}
                    contentContainerStyle={styles.productsListContent}
                    showsVerticalScrollIndicator={false}
                >
                    {loading ? (
                        <ModernCard variant="glass" style={styles.loadingCard}>
                            <Text style={styles.loadingText}>Cargando productos...</Text>
                        </ModernCard>
                    ) : filteredProducts.length === 0 ? (
                        <ModernCard variant="glass" style={styles.emptyCard}>
                            <Ionicons name="cube" size={48} color="rgba(255, 255, 255, 0.3)" />
                            <Text style={styles.emptyTitle}>
                                No hay <Text style={styles.emptyHighlight}>Productos</Text>
                            </Text>
                            <Text style={styles.emptyDescription}>
                                {searchQuery || activeFilter !== 'all' ? 
                                    'No se encontraron productos con los filtros aplicados' :
                                    'Crea tu primer producto para comenzar a gestionar tu inventario'
                                }
                            </Text>
                        </ModernCard>
                    ) : (
                        filteredProducts.map((product) => (
                            <ModernProductCard
                                key={product._id}
                                product={product}
                                onEdit={(prod) => {
                                    setEditingProduct(prod);
                                    setShowEditModal(true);
                                }}
                                onDelete={userRole === 'admin' ? handleDeleteProduct : undefined}
                                onToggleStatus={handleToggleStatus}
                                userRole={userRole}
                            />
                        ))
                    )}
                </ScrollView>
            </SafeAreaView>
            
            {/* Create Modal */}
            <ModernProductModal
                visible={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSave={handleCreateProduct}
                categories={categories}
                subcategories={subcategories}
                loading={loading}
            />
            
            {/* Edit Modal */}
            <ModernProductModal
                visible={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    setEditingProduct(null);
                }}
                onSave={handleEditProduct}
                editingProduct={editingProduct}
                categories={categories}
                subcategories={subcategories}
                loading={loading}
            />
        </View>
    );
};

// Main Component with Theme Provider
const ModernProductsModule: React.FC<ModernProductsModuleProps> = (props) => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ModernProductsModuleContent {...props} />
            </ThemeProvider>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#111827',
    },
    safeArea: {
        flex: 1,
    },
    
    // Modern Header Styles (same as categories)
    modernHeader: {
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        paddingVertical: 20,
        paddingHorizontal: 24,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    headerTitleContainer: {},
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
    },
    headerTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        marginTop: 4,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    themeToggle: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButton: {
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(27, 98, 252, 0.3)',
        paddingHorizontal: 16,
    },
    addButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    addButtonText: {
        color: '#1b62fc',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Figtree',
    },
    
    // Search and Filter Styles
    searchContainer: {
        paddingHorizontal: 24,
        paddingVertical: 20,
        gap: 16,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        fontFamily: 'Figtree',
    },
    filterButtons: {
        flexDirection: 'row',
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        marginRight: 8,
    },
    filterButtonActive: {
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        borderColor: 'rgba(27, 98, 252, 0.3)',
    },
    filterText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 14,
        fontWeight: '500',
        fontFamily: 'Figtree',
    },
    filterTextActive: {
        color: '#1b62fc',
        fontWeight: '600',
    },
    
    // Products List Styles
    productsList: {
        flex: 1,
    },
    productsListContent: {
        padding: 24,
        gap: 16,
    },
    
    // Product Card Styles
    productCard: {
        padding: 20,
    },
    cardHeader: {
        marginBottom: 16,
    },
    productInfo: {},
    productTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    productName: {
        flex: 1,
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        marginRight: 12,
        fontFamily: 'Figtree',
    },
    productSku: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        marginBottom: 8,
        fontFamily: 'Figtree',
    },
    productDescription: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        lineHeight: 20,
        fontFamily: 'Figtree',
    },
    
    productDetails: {
        gap: 12,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        flex: 1,
    },
    detailLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
        flex: 1,
    },
    
    stockSection: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    stockInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 12,
    },
    stockIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    stockText: {
        flex: 1,
        fontSize: 14,
        color: 'white',
        fontWeight: '600',
        fontFamily: 'Figtree',
    },
    stockDetails: {
        flexDirection: 'row',
        gap: 16,
    },
    stockDetail: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    
    cardActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    toggleButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    deleteButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalScrollView: {
        flex: 1,
        width: '100%',
    },
    modalContainer: {
        paddingHorizontal: 20,
        paddingVertical: 40,
        justifyContent: 'center',
        minHeight: height,
    },
    modalCard: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
    },
    modalTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    modalCloseButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    // Form Styles
    modalForm: {
        maxHeight: height * 0.6,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: 'white',
        marginBottom: 16,
        marginTop: 24,
        fontFamily: 'Figtree',
    },
    sectionTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    formGroup: {
        marginBottom: 20,
    },
    formLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        marginBottom: 8,
        fontFamily: 'Figtree',
    },
    formLabelHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    modernInput: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: 'white',
        fontFamily: 'Figtree',
    },
    textAreaInput: {
        height: 80,
        textAlignVertical: 'top',
    },
    formRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    formColumn: {
        flex: 1,
    },
    formColumnThird: {
        flex: 1,
    },
    pickerContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
        overflow: 'hidden',
    },
    modernPicker: {
        color: 'white',
        backgroundColor: 'transparent',
    },
    
    modalActions: {
        flexDirection: 'row',
        gap: 12,
    },
    modalCancelButton: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    modalSaveButton: {
        flex: 2,
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(27, 98, 252, 0.3)',
    },
    cancelButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Figtree',
    },
    saveButtonText: {
        color: '#1b62fc',
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Figtree',
    },
    
    // Loading and Empty States
    loadingCard: {
        padding: 40,
        alignItems: 'center',
    },
    loadingText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 16,
        fontFamily: 'Figtree',
    },
    emptyCard: {
        padding: 40,
        alignItems: 'center',
        gap: 16,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
    },
    emptyHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    emptyDescription: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        textAlign: 'center',
        lineHeight: 20,
        fontFamily: 'Figtree',
    },
});

export default ModernProductsModule;
