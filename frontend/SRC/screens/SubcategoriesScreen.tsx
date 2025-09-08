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
import { Subcategory, Category } from '../types';
import { globalStyles, componentStyles } from '../styles';


const SubCategoriesScreen: React.FC = () => {
    //Autenticacion y permisos
    const { canEdit, canDelete } = useAuth();
    //Estados de los componentes
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);

    // Estado deol formulario
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        categoryId: '',
    });
    //Cargar categorias
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            await Promise.all([loadSubcategories(), loadCategories()]);
        } catch (error) {
            console.warn('Error cargando datos;', error);
        }
    };

    //Funcion para cargar categorias desde la api
    const loadSubcategories = async () => {
        try {
            const response = await apiService.get<Subcategory[]>('/subcategories');
            if (response.success && response.data && Array.isArray(response.data)) {
                setSubcategories(response.data);
            }
        } catch (error) {
            console.warn('Error cargando subcategorias:', error);
            Alert.alert('Error', 'No se pudieron cargar las subcategorias');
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
    // manejar actualizacion manual
    const handledRefresh = () => {
        setIsRefreshing(true);
        loadData();
    };

    const openCreateModal = () => {
        setEditingSubcategory(null);
        setFormData({ name: '', description: '', categoryId: '' });
        setIsModalVisible(true);
    };

    const openEditModal = (subcategory: Subcategory) => {
        setEditingSubcategory(subcategory);
        setFormData({
            name: subcategory.name,
            description: subcategory.description || '',
            categoryId: typeof subcategory.category === 'string' ? subcategory.category : subcategory.categoryId
        });
        setIsModalVisible(true);
    };

    const closeModal = () => {
        setIsModalVisible(false);
        setEditingSubcategory(null);
        setFormData({ name: '', description: '', categoryId: '' });
    };

    const handledSave = async () => {
        if (!formData.name.trim()) {
            Alert.alert('Error', 'El nombre es requerido');
            return;
        }
        if (!formData.categoryId) {
            Alert.alert('Error', 'La categoría es requerida');
            return;
        }

        try {
            setIsLoading(true);
            if (editingSubcategory) {
                //Actualizar subcategoria existente
                const response = await apiService.put(`/subcategories/${editingSubcategory._id}`, formData);
                if (response.success) {
                    Alert.alert('Exito', 'Subcategoria actulizada correctamente ');
                    closeModal();
                    loadSubcategories();
                }
            } else {
                // Crear nueva subcategoria
                const response = await apiService.post('/subcategories', formData);
                if (response.success) {
                    Alert.alert('Exito', 'Subcategoria creada correctamente');
                    closeModal();
                    loadSubcategories();
                }
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Error al guardar la subcategoria');
        } finally {
            setIsLoading(false);
        }

    };
    const handleDelete = (subcategory: Subcategory) => {
        Alert.alert(
            'Confimar Elininacion',
            `¿Estas seguro que deseas eliminar la subcategoria "${subcategory.name}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => performDelete(subcategory._id),
                },
            ]
        );
    };

    const performDelete = async (subcategoryId: string) => {
        try {
            setIsLoading(true);
            const response = await apiService.delete(`/subcategories/${subcategoryId}`);
            if (response.success) {
                Alert.alert('Exito', 'Subcategoria eliminada correctamente');
                loadSubcategories();
            }
        } catch (error: any) {
            if (__DEV__) {
                console.log('Error en eliminacion', error);
            }
            //Manejo especifico para el error de subcategorias asociadas 
            const errorMessage = error.message || '';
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
    };

    // funcion para activar o desactivar subcategoria
    const handleToggleStatus = (subcategory: Subcategory) => {
        const action = subcategory.isActive ? 'Desactivar' : 'Activar';
        const warningMessage = subcategory.isActive
            ? 'Al desactivar esta subcategoria, tambien se desactivaran todos los productos asociados'
            : 'Al activar esta subcategoria, podras gestionar sus productos nuevamente';

        Alert.alert(
            `${action.charAt(0).toUpperCase() + action.slice(1)} Subcategoria`,
            `Estas seguro de que deseas ${action} la subcategoria "${subcategory.name}"?\n\n${warningMessage}`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: action.charAt(0).toUpperCase() + action.slice(1),
                    style: subcategory.isActive ? 'destructive' : 'default',
                    onPress: () => performToggleStatus(subcategory._id),
                },
            ]
        );
    };
    const performToggleStatus = async (subcategoryId: string) => {
        try {
            setIsLoading(true);
            const response = await apiService.patch(`/subcategories/${subcategoryId}/toggle-status`);
            if (response.success) {
                Alert.alert('Exito', response.message || 'Estado de subcategoria actualizado correctamente');
                loadSubcategories();
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Error al cambiar el estado de la subcategoria');
        } finally {
            setIsLoading(false);
        }
    };
    const getCategoryName = (categoryId: string) => {
        const category = categories.find(cat => cat._id === categoryId);
        return category ? category.name : 'Categoria desconocida';
    };
    const SubcategoryCard: React.FC<{ subcategory: Subcategory }> = ({ subcategory }) => (
        <View style={[
            componentStyles.baseCard,
            !subcategory.isActive && componentStyles.cardInactive]}>
                <View style={componentStyles.cardHeader}>
                    <View style={componentStyles.cardInfo}>
                        <View style={componentStyles.titleRow}>
                            <Text style={[
                                componentStyles.cardTitle,
                                !subcategory.isActive && componentStyles.cardTitleInactive
                            ]}>
                                {subcategory.name}
                            </Text>
                            <View style={[
                                componentStyles.statusBadge,
                                subcategory.isActive ? componentStyles.statusBadgeActive : componentStyles.statusBadgeInactive]}>
                                <Text style={[
                                    componentStyles.statusBadgeText,
                                    subcategory.isActive ? componentStyles.statusBadgeTextActive : componentStyles.statusBadgeTextInactive
                                ]}>
                                    {subcategory.isActive ? 'Activa' : 'Inactiva'}
                                </Text>
                            </View>
                        </View>
                        <View style={componentStyles.categoryBadge}>
                            <Text style={componentStyles.categoryBadgeText}>
                                {typeof subcategory.category === 'object' ? subcategory.category.name :  getCategoryName(subcategory.category)}
                            </Text>
                        </View>
                        {subcategory.description && (
                            <Text style={[
                                componentStyles.cardDescription,
                                !subcategory.isActive && componentStyles.cardDescriptionInactive
                            ]}>
                                {subcategory.description}
                            </Text>
                        )}

                        <Text style={componentStyles.cardDate}>
                            Creado: {new Date(subcategory.createdAt).toLocaleDateString()}
                        </Text>
                    </View>

                    <View style={componentStyles.cardActions}>
                    {canEdit () && (
                        <TouchableOpacity
                            style={[
                                componentStyles.toggleButton, subcategory.isActive ? componentStyles.toggleButtonActive : componentStyles.toggleButtonInactive
                            ]}
                            onPress={() => handleToggleStatus(subcategory)}
                        >
                            <Text style={componentStyles.toggleButtonText}>
                                {subcategory.isActive ? 'Desactivar' : 'Activar'}
                            </Text>
                        </TouchableOpacity>
                    )}
                        {canEdit() && (
                            <TouchableOpacity
                                style={[componentStyles.actionButton, componentStyles.editButton]}
                                onPress={() => openEditModal(subcategory)}
                            >
                                <Ionicons name='create' size={18} color='white' />
                            </TouchableOpacity>
                        )}

                        {canDelete() && (
                            <TouchableOpacity
                                style={[componentStyles.actionButton, componentStyles.deleteButton]}
                                onPress={() => handleDelete(subcategory)}
                            >
                                <Ionicons name='trash' size={18} color='white' />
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
                <Text style={globalStyles.loadingText}>Cargando Subcategorias....</Text>
            </View>
        );
    }
    return (
        <View style={globalStyles.screenContainer}>
            <View style={globalStyles.screenHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="albums" size={24} color="white" style={{ marginRight: 8 }} />
                    <Text style={globalStyles.headerTitle}>Subcategorias</Text>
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
                {subcategories.length === 0 ? (
                    <View style={globalStyles.emptyStateContainer}>
                        <Text style={globalStyles.titleText}>Subcategrias</Text>
                        <Text style={globalStyles.emptyStateText}>No hay subcategorias</Text>
                        <Text style={globalStyles.emptyStateSubtext}>
                            {canEdit() ? 'Toca "Agregar" para crear la primera subcategoria:' : 'No se han creado subcategorias aun'}
                        </Text>
                    </View>
                ) : (
                    subcategories.map((subcategory) => (
                        <SubcategoryCard key={subcategory.Id} subcategory={subcategory} />
                    ))
                )}
            </ScrollView>
            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={closeModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 20,
                }}>
                    <View style={[globalStyles.card, { width: '100%', maxWidth: 400 }]}>
                        <View style={globalStyles.cardHeader}>
                            <Text style={globalStyles.titleText}>
                                {editingSubcategory ? 'Editar Subcategoria' : 'Nueva Subcategoria'}
                            </Text>
                            <TouchableOpacity
                                style={globalStyles.dangerButton}
                                onPress={closeModal}
                            >
                                <Text style={globalStyles.dangerButtonText}>X</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <ScrollView style={{ padding: 16 }}>
                            <View style={globalStyles.inputContainer}>
                                <Text style={globalStyles.inputLabel}>Categoria*</Text>
                                <View style={[globalStyles.textInput, { paddingHorizontal: 0 }]}>
                                    <Picker 
                                        selectedValue={formData.categoryId}
                                        onValueChange={(value:string) => setFormData({ ...formData, categoryId: value })}
                                        style={{color: '#333'}}
                                    >
                                        <Picker.Item label="Seleccione una categoria" value="" />
                                        {categories.map((category) => (
                                            <Picker.Item 
                                                key={category._id} 
                                                label={category.name} 
                                                value={category._id}
                                            />
                                        ))}
                                    </Picker>
                                </View>
                            </View>

                            <View style={globalStyles.inputContainer}>
                                <Text style={globalStyles.inputLabel}>Nombre*</Text>
                                <TextInput
                                    style={globalStyles.textInput}
                                    value={formData.name}
                                    onChangeText={(value) => setFormData({ ...formData, name: value })}
                                    placeholder="Nombre de la subcategoría"
                                    placeholderTextColor="#999"
                                />
                            </View>

                            <View style={globalStyles.inputContainer}>
                                <Text style={globalStyles.inputLabel}>Descripción</Text>
                                <TextInput
                                    style={[globalStyles.textInput, { height: 80, textAlignVertical: 'top' }]}
                                    value={formData.description}
                                    onChangeText={(value) => setFormData({ ...formData, description: value })}
                                    placeholder="Descripción de la subcategoría (opcional)"
                                    placeholderTextColor="#999"
                                    multiline={true}
                                    numberOfLines={3}
                                />
                            </View>

                            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 16 }}>
                                <TouchableOpacity
                                    style={globalStyles.secondaryButton}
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
                                        <ActivityIndicator color="#ffffff" size="small" />
                                    ) : (
                                        <Text style={globalStyles.primaryButtonText}>
                                            {editingSubcategory ? 'Actualizar' : 'Crear'}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );

};
export default SubCategoriesScreen;