import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Alert,
    Modal,
    TextInput,
    RefreshControl,
    ActivityIndicator,
} from 'react-native'
import { Picker } from '@react-native-picker/picker';//selector desplegable 
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { Product, Subcategory, Category } from '../types';
import styles, { globalStyles, componentStyles } from '../styles';


const ProductsScreen: React.FC = () => {
    //Autenticacion y permisos
    const { canEdit, canDelete } = useAuth();
    //Estados de los componentes
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [filteredSubcategories, setFilteredSubcategories] = useState<Subcategory[]>([]);


    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    // Estado del formulario
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        shortDescription: '',
        sku: '',
        categoryId: '',
        subcategoryId: '',
        price: '',
        comparePrice: '',
        cost: '',
        stockQuantity: '',
        minStock: '',
        weight: '',
        length: '',
        width: '',
        height: '',
    });
    //Cargar categorias
    useEffect(() => {
        loadData();
    }, []);
    useEffect(() => {
        //Filtar subcategorias cuadno cambia la categpria selecionado en el formulario 
        if (formData.categoryId) {
            const filtered = subcategories.filter(sub => typeof sub.category === 'object' ? sub.category._id === formData.categoryId : sub.category === formData.categoryId);
            setFilteredSubcategories(filtered);

            //limpiar Subcategorias si no esta le neuva lista
            const isValidSubcategory = filtered.some(sub => sub._id === formData.subcategoryId);
            if (!isValidSubcategory) {
                setFormData(prev => ({ ...prev, subcategoryId: '' }));
            }
        } else {
            setFilteredSubcategories([]);
            setFormData(prev => ({ ...prev, subcategoryId: '' }));
        }
    }, [formData.categoryId, subcategories]);


    const loadData = async () => {
        try {
            await Promise.all([loadProducts(), loadCategories(), loadSubcategories()]);
        } catch (error) {
            console.warn('Error cargando datos;', error);
        }
    };

    //Funcion para cargar categorias desde la api
    const loadProducts = async () => {
        try {
            const response = await apiService.get<Product[]>('/products');
            if (response.success && response.data && Array.isArray(response.data)) {
                setProducts(response.data);
            }
        } catch (error) {
            console.warn('Error cargando productos:', error);
            Alert.alert('Error', 'No se pudieron cargar los productos');
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };
    const loadCategories = async () => {
        try {
            const response = await apiService.get<Category[]>('/categories');
            if (response.success && response.data && Array.isArray(response.data)) {
                setCategories(response.data);
            }
        } catch (error) {
            console.warn('Error cargando categorias:', error);
            Alert.alert('Error', 'No se pudieron cargar las categorias');
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };
    const loadSubcategories = async () => {
        try {
            const response = await apiService.get<Subcategory[]>('/subcategories');
            if (response.success && response.data && Array.isArray(response.data)) {
                setSubcategories(response.data);
            }
        } catch (error) {
            console.warn('Error cargando subcategorias:', error);
        }
    };

    // manejar actualizacion manual
    const handledRefresh = () => {
        setIsRefreshing(true);
        loadData();
    };
    const resetFormData = () => ({
        name: '',
        description: '',
        shortDescription: '',
        sku: '',
        categoryId: '',
        subcategoryId: '',
        price: '',
        comparePrice: '',
        cost: '',
        stockQuantity: '',
        minStock: '',
        weight: '',
        length: '',
        width: '',
        height: '',

    });

    const openCreateModal = () => {
        setEditingProduct(null);
        setFormData({ resetFormData });
        setIsModalVisible(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            description: product.description || '',
            showDescription: product.showDescription || '',
            sku: product.sku,
            categoryId: typeof product.category === 'object' ? product.category._id : product.category,
            subcategoryId: typeof product.subcategory === 'object' ? product.subcategory._id : product.subcategory,
            price: product.price.toString(),
            comparePrice: product.comparePrice.toString() || '',
            cost: product.cost?.toString() || '',
            stockQuantity: product.stock.quantity.toString(),
            minStock: product.stock.minStock.toString(),
            weight: product.dimensions?.weight?.toString(),
            length: product.dimensions?.length?.toString(),
            width: product.dimensions?.width?.toString(),
            height: product.dimensions?.height?.toString(),
        });
        setIsModalVisible(true);
    };

    const closeModal = () => {
        setIsModalVisible(false);
        setEditingProduct(null);
        setFormData(resetFormData());
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            Alert.alert('Error', 'El nombre es requerido')
            return false;
        }
        if (!formData.sku.trim()) {
            Alert.alert('Error', 'El SKU es requerido')
            return false;
        }
        if (!formData.categoryId.trim()) {
            Alert.alert('Error', 'La categoría es requerida')
            return false;
        }
        if (!formData.subcategoryId.trim()) {
            Alert.alert('Error', 'La subcategoría es requerida')
            return false;
        }
        if (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
            Alert.alert('Error', 'El precio debe ser un numero valido mayor a 0')
            return false;
        }

        if (!formData.stockQuantity || isNaN(Number(formData.stockQuantity)) || Number(formData.stockQuantity) <= 0) {
            Alert.alert('Error', 'La cantidad en stock debe ser un numero valido mayor a 0')
            return false;
        }
        return true;

    };
    const handledSave = async () => {
        if (!validateForm()) return;
        try {
            setIsLoading(true);
            const ProductData = {
                name: formData.name.trim(),
                description: formData.description.trim() || undefined,
                shortDescription: formData.shortDescription.trim() || undefined,
                sku: formData.sku.trim(),
                categoryId: formData.categoryId,
                subcategoryId: formData.subcategoryId,
                price: Number(formData.price),
                comparePrice: formData.comparePrice ? Number(formData.comparePrice) : undefined,
                cost: formData.cost ? Number(formData.cost) : undefined,
                stock: {
                    quantity: Number(formData.stockQuantity),
                    minStock: Number(formData.minStock) || 0,
                    trackStock: true,
                },
                dimensions: {
                    weight: formData.weight ? Number(formData.weight) : undefined,
                    length: formData.length ? Number(formData.length) : undefined,
                    width: formData.width ? Number(formData.width) : undefined,
                    height: formData.height ? Number(formData.height) : undefined,
                },
            };
            if (editingProduct) {
                const response = await apiService.put(`/products/${editingProduct._id}`, ProductData);
                if (response.success) {
                    Alert.alert('Exito', 'Producto actualizado correctamente ');
                    closeModal();
                    loadProducts();
                }
            } else {
                // Crear nuevo producto
                const response = await apiService.post('/products', ProductData);
                if (response.success) {
                    Alert.alert('Exito', 'Producto creado correctamente ');
                    closeModal();
                    loadProducts();
                }
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Error al guardar el producto');
        } finally {
            setIsLoading(false);
        }

    };
    const handleDelete = (product: Product) => {
        Alert.alert(
            'Confimar Elininacion',
            `¿Estas seguro que deseas eliminar el producto "${product.name}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => performDelete(product._id),
                },
            ]
        );
    };

    const performDelete = async (productId: string) => {
        try {
            setIsLoading(true);
            const response = await apiService.delete(`/products/${productId}`);
            if (response.success) {
                Alert.alert('Exito', 'Producto eliminado correctamente');
                loadProducts();
            }
        } catch (error: any) {
            if (__DEV__) {
                console.log('Error en eliminacion', error);
            }
            Alert.alert('Error', error.message || 'Error al eliminar el producto');
        } finally {
            setIsLoading(false);
        }
    };
    //Manejo especifico para el error de subcategorias asociadas 
    /* const errorMessage = error.message || '';
     if (errorMessage.includes('productos asociadas') ||
         errorMessage.includes('tiene productos') ||
         errorMessage.includes('products associated') ||
         errorMessage.toLowerCase().includes('productos asociadas')) {
         Alert.alert(
             'No se puede eliminar',
             'Esta categoria tiene productos asociados.\n\nPara eliminarla, primero debes:\n\n * Eliminar todos los productos de esta categoria. o \n * Cambiar los productos a otra categoria\n\nLuego podras eliminar esta categoria. ',
             [{ text: 'Entendido', style: 'default' }]
         );
     } else {
         Alert.alert('Error', errorMessage || 'Error al eliminar la subcategoria');
     }
 } finally {
     setIsLoading(false);
 }
};*/

    // funcion para activar o desactivar subcategoria
    const handleToggleStatus = (Product: Product) => {
        const action = Product.isActive ? 'Desactivar' : 'Activar';
        const warningMessage = Product.isActive
            ? 'El producto no esta para la venta mientras este desactivado '
            : 'El producto volvera a estar disponible para la venta';

        Alert.alert(
            `${action.charAt(0).toUpperCase() + action.slice(1)} Producto`,
            `Estas seguro de que deseas ${action} el producto "${Product.name}"?\n\n${warningMessage}`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: action.charAt(0).toUpperCase() + action.slice(1),
                    style: Product.isActive ? 'destructive' : 'default',
                    onPress: () => performToggleStatus(Product._id),
                },
            ]
        );
    };

    const performToggleStatus = async (ProductId: string) => {
        try {
            setIsLoading(true);
            const response = await apiService.patch(`/products/${ProductId}/toggle-status`);
            if (response.success) {
                Alert.alert('Exito', response.message || 'Estado de producto actualizado correctamente');
                loadProducts();
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Error al cambiar el estado del producto');
        } finally {
            setIsLoading(false);
        }
    };

    const getCategoryName = (categoryId: string) => {
        const category = categories.find(cat => cat._id === categoryId);
        return category ? category.name : 'Categoria desconocida';
    };
    const getSubcategoryName = (subcategoryId: string) => {
        const subcategory = subcategories.find(sub => sub._id === subcategoryId);
        return subcategory ? subcategory.name : 'Subcategoria desconocida';
    };
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price);
    };
    const ProductCard: React.FC<{ product: Product }> = ({ product }) => (
        <View style={[
            componentStyles.baseCard,
            !product.isActive && componentStyles.cardInactive]}>
            <View style={componentStyles.cardHeader}>
                <View style={componentStyles.cardInfo}>
                    <View style={componentStyles.titleRow}>
                        <Text style={[
                            componentStyles.cardTitle,
                            !product.isActive && componentStyles.cardTitleInactive
                        ]}>
                            {product.name}
                        </Text>
                        <View style={componentStyles.priceContainer}>
                            <Text style={[componentStyles.price, !product.isActive && componentStyles.priceInactive]}>
                                {formatPrice(product.price)}
                            </Text>

                            <View style={[
                                componentStyles.statusBadge,
                                product.isActive ? componentStyles.statusBadgeActive : componentStyles.statusBadgeInactive
                            ]}>
                                <Text style={[
                                    componentStyles.statusBadgeText,
                                    product.isActive ? componentStyles.statusBadgeTextActive : componentStyles.statusBadgeTextInactive
                                ]}>
                                    {product.isActive ? 'Activa' : 'Inactiva'}
                                </Text>
                            </View>
                        </View>
                    </View>
                    <View style={componentStyles.badgeContainer}>
                        <View style={componentStyles.categoryBadge}>
                            <Text style={componentStyles.categoryBadgeText}>
                                {typeof product.category === 'object' ? product.category.name : getCategoryName(product.category)}
                            </Text>
                        </View>
                        <View style={componentStyles.subcategoryBadge}>
                            <Text style={componentStyles.categoryBadgeText}>
                                {typeof product.subcategory === 'object' ? product.subcategory.name : getSubcategoryName(product.subcategory)}
                            </Text>
                        </View>
                    </View>

                    <View style={componentStyles.productDetails}>
                        <Text style={[componentStyles.productSku, !product.isActive && componentStyles.productDetailInactive]}>
                            {product.subcategory.details}
                        </Text>
                        <Text style={[componentStyles.productStock, !product.isActive && componentStyles.productDetailInactive]}>
                            Stock: {product.stock.quantity} unidades {!product.stock.quantity <= product.stock.minStock && (
                                <Text style={componentStyles.lowStockWarning}>(Bajo stock!)
                                </Text>
                            )}
                        </Text>
                    </View>

                    {product.shortDescription && (
                        <Text style={[
                            componentStyles.cardDescription,
                            !product.isActive && componentStyles.cardDescriptionInactive
                        ]}>
                            {product.shortDescription}
                        </Text>
                    )}

                    <Text style={componentStyles.productDate}>
                        Creado: {new Date(product.createdAt).toLocaleDateString()}
                    </Text>
                </View>

                <View style={componentStyles.actionButtonsContainer}>
                    {canEdit() && (
                        <TouchableOpacity
                            style={[
                                componentStyles.toggleButton, product.isActive ? componentStyles.toggleButtonActive : componentStyles.toggleButtonInactive
                            ]}
                            onPress={() => handleToggleStatus(product)}
                        >
                            <Text style={componentStyles.toggleButtonText}>
                                {product.isActive ? 'Desactivar' : 'Activar'}
                            </Text>
                        </TouchableOpacity>
                    )}
                    {canEdit() && (
                        <TouchableOpacity
                            style={componentStyles.actionButton}
                            onPress={() => openEditModal(product)}
                        >
                            <Ionicons name='create' size={18} color='#2196F3' />
                        </TouchableOpacity>
                    )}

                    {canDelete() && (
                        <TouchableOpacity
                            style={[componentStyles.actionButton, componentStyles.deleteButton]}
                            onPress={() => handleDelete(product)}
                        >
                            <Ionicons name='trash' size={18} color='#F44336' />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );

    if (isLoading && !isRefreshing) {
        return (
            <View style={globalStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#4ECDC4" />
                <Text style={globalStyles.loadingText}>Cargando Productos....</Text>
            </View>
        );
    }
    return (
        <View style={globalStyles.screenContainer}>
            <View style={globalStyles.screenHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="cube" size={24} color="white" style={{ marginRight: 8 }} />
                    <Text style={globalStyles.headerTitle}>Producto</Text>
                </View>
                {canEdit() && (
                    <TouchableOpacity
                        style={globalStyles.primaryButton}
                        onPress={openCreateModal}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Ionicons name="add" size={20} color="white" style={{ marginRight: 8 }} />
                            <Text style={globalStyles.primaryButtonText}>Agregar</Text>
                        </View>
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView
                style={globalStyles.screenContainer}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handledRefresh}
                        colors={['#4ECDC4']}
                    />
                }
            >
                {products.length === 0 ? (
                    <View style={globalStyles.emptyStateContainer}>
                        <Text style={globalStyles.titleText}>Productos</Text>
                        <Text style={globalStyles.emptyStateText}>No hay productos</Text>
                        <Text style={globalStyles.emptyStateSubtext}>
                            {canEdit() ? 'Toca "Agregar" para crear el primer producto:' : 'No se han creado productos aun'}
                        </Text>
                    </View>
                ) : (
                    products.map((product) => (
                        <ProductCard key={product._id || product.id} product={product} />
                    ))
                )}
            </ScrollView>

            {isModalVisible && (
                <View style={globalStyles.productsModalOverlay}>
                    <View style={globalStyles.productsModalContent}>
                        <View style={globalStyles.productsModalHeader}>
                            <Text style={globalStyles.productsModalTitle}>
                                {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                            </Text>
                            <TouchableOpacity
                                style={globalStyles.productsModalCloseButton}
                                onPress={closeModal}
                            >
                                <Text style={globalStyles.productsModalCloseButton}>X</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={true}>
                            <Text style={globalStyles.productsFormSectionTitle}>
                                Informacion basica
                            </Text>
                            <View style={globalStyles.productsFormGroup}>
                                <Text style={globalStyles.productsFormLabel}>Nombre*</Text>
                                <TextInput
                                    style={globalStyles.productsFormInput}
                                    value={formData.name}
                                    onChangeText={(value) => setFormData({ ...formData, name: value })}
                                    placeholder="Nombre del producto"
                                    placeholderTextColor="#999"
                                />
                            </View>

                            <Text style={globalStyles.productsFormSectionTitle}>
                                Informacion basica
                            </Text>
                            <View style={globalStyles.productsFormGroup}>
                                <Text style={globalStyles.productsFormLabel}>SkU*</Text>
                                <TextInput
                                    style={globalStyles.productsFormInput}
                                    value={formData.sku}
                                    onChangeText={(value) => setFormData({ ...formData, sku: value })}
                                    placeholder="SKU del producto"
                                    placeholderTextColor="#999"
                                />
                            </View>
                            <Text style={globalStyles.productsFormSectionTitle}>Categoriazacion</Text>

                            <View style={globalStyles.productsFormGroup}>
                                <Text style={globalStyles.productsFormLabel}>Categoria*</Text>

                                <View style={[globalStyles.textInput, { paddingHorizontal: 0 }]}>
                                    <Picker
                                        selectedValue={formData.categoryId}
                                        onValueChange={(value: string) => setFormData({ ...formData, categoryId: value })}
                                        style={{ color: '#333' }}>

                                        <Picker.Item label="Seleccione una categoria" value="" />
                                        {categories.map((category) => (
                                            <Picker.Item key={category._id || category.id} label={category.name} value={category._id || category.id} />
                                        ))}
                                    </Picker>

                                </View>
                            </View>

                                <View style={globalStyles.productsFormGroup}>
                                    <Text style={globalStyles.productsFormLabel}>Subcategoria*</Text>
                                    <View style={[globalStyles.productsFormPickerContainer, filteredSubcategories.length === 0 && globalStyles.productsFormPickerDisabled]}>
                                        <Picker
                                            selectedValue={formData.subcategoryId}
                                            onValueChange={(value: string) => setFormData({ ...formData, subcategoryId: value })}
                                            style={globalStyles.productsFormPicker} enabled={filteredSubcategories.length > 0}>
                                            <Picker.Item label={filteredSubcategories.length > 0 ? "Seleccione una subcategoria" : "primero selecione una categoria"} value="" />
                                            {subcategories.map((subcategory) => (
                                                <Picker.Item key={subcategory._id} label={subcategory.name} value={subcategory._id} />
                                            ))}
                                        </Picker>
                                    </View>
                                </View>
                                <Text style={globalStyles.productsFormSectionTitle}>Precios</Text>

                                <View style={globalStyles.productsFormGroup}>
                                    <Text style={globalStyles.productsFormLabel}>Precio</Text>
                                    <TextInput style={globalStyles.productsFormInput} value={formData.price} onChangeText={(value) => setFormData({ ...formData, price: value })} placeholder=" numeric" />
                                </View>

                                <Text style={globalStyles.productsFormSectionTitle}>Cantidad de Stock</Text>

                                <View style={globalStyles.productsFormGroup}>
                                    <Text style={globalStyles.productsFormLabel}>Precio</Text>
                                    <TextInput style={globalStyles.productsFormInput} value={formData.stockQuantity} onChangeText={(value) => setFormData({ ...formData, price: value })} placeholder=" numeric" />
                                </View>

                                <View style={globalStyles.productsModalActions}>
                                    <TouchableOpacity style={globalStyles.productsModalCancelButtonText}
                                        onPress={closeModal}
                                    >
                                        <Text style={globalStyles.secondaryButtonText}>Cancelar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={globalStyles.primaryButton}
                                        onPress={handledSave}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <ActivityIndicator color='#fff' size='small' />
                                        ) : (
                                            <Text style={globalStyles.productsModalSaveButtonText}>
                                                {editingProduct ? 'Actualizar' : 'Guardar'}
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                        </ScrollView>
                    </View>
                </View >
            )}
        </View >
    );

};
export default ProductsScreen;