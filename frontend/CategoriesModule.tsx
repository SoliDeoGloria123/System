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
} from 'react-native';
import { API_CONFIG } from './config/api';
import storageService from './SRC/services/storage-simple';

interface Category {
    _id: string;
    name: string;
    description: string;
    isActive: boolean;
    productsCount?: number;
}

interface CategoriesModuleProps {
    userRole: string;
    onBack: () => void;
}

const CategoriesModule: React.FC<CategoriesModuleProps> = ({ userRole, onBack }) => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [newCategory, setNewCategory] = useState({
        name: '',
        description: '',
    });

    useEffect(() => {
        fetchCategories();
    }, []);    const fetchCategories = async () => {
        try {
            setLoading(true);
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
            } else {
                Alert.alert('Error', 'No se pudieron cargar las categorías');
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            Alert.alert('Error', 'Error de conexión al cargar categorías');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCategory = async () => {
        if (!newCategory.name.trim()) {
            Alert.alert('Error', 'El nombre de la categoría es obligatorio');
            return;
        }        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newCategory),
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Éxito', 'Categoría creada exitosamente');
                setShowCreateModal(false);
                setNewCategory({ name: '', description: '' });
                fetchCategories();
            } else {
                Alert.alert('Error', data.message || 'Error al crear la categoría');
            }
        } catch (error) {
            console.error('Error creating category:', error);
            Alert.alert('Error', 'Error de conexión al crear la categoría');
        }
    };

    const handleEditCategory = async () => {
        if (!editingCategory || !editingCategory.name.trim()) {
            Alert.alert('Error', 'El nombre de la categoría es obligatorio');
            return;
        }        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}/${editingCategory._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: editingCategory.name,
                    description: editingCategory.description,
                }),
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Éxito', 'Categoría actualizada exitosamente');
                setShowEditModal(false);
                setEditingCategory(null);
                fetchCategories();
            } else {
                Alert.alert('Error', data.message || 'Error al actualizar la categoría');
            }
        } catch (error) {
            console.error('Error updating category:', error);
            Alert.alert('Error', 'Error de conexión al actualizar la categoría');
        }
    };

    const handleDeleteCategory = (category: Category) => {
        if (userRole !== 'admin') {
            Alert.alert('Sin permisos', 'Solo los administradores pueden eliminar categorías');
            return;
        }

        Alert.alert(
            'Confirmar eliminación',
            `¿Estás seguro de que quieres eliminar la categoría "${category.name}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: () => deleteCategory(category._id) }
            ]
        );
    };

    const deleteCategory = async (categoryId: string) => {
        try {            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}/${categoryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Éxito', 'Categoría eliminada exitosamente');
                fetchCategories();
            } else {
                Alert.alert('Error', data.message || 'Error al eliminar la categoría');
            }
        } catch (error) {
            console.error('Error deleting category:', error);
            Alert.alert('Error', 'Error de conexión al eliminar la categoría');
        }
    };

    const toggleCategoryStatus = async (category: Category) => {
        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}/${category._id}/status`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ isActive: !category.isActive }),
            });
            const data = await response.json();
            if (data.success) {
                fetchCategories();
            } else {
                Alert.alert('Error', data.message || 'No se pudo cambiar el estado');
            }
        } catch (error) {
            console.error('Error toggling category status:', error);
            Alert.alert('Error', 'Error de conexión al cambiar el estado');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Text style={styles.backButtonText}>← Volver</Text>
                </TouchableOpacity>
                <Text style={styles.title}>📂 Gestión de Categorías</Text>
                <Text style={styles.roleText}>Rol: {userRole === 'admin' ? 'Administrador' : 'Coordinador'}</Text>
            </View>

            <View style={styles.actionsContainer}>
                <TouchableOpacity 
                    style={styles.createButton} 
                    onPress={() => setShowCreateModal(true)}
                >
                    <Text style={styles.createButtonText}>+ Nueva Categoría</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={styles.refreshButton} 
                    onPress={fetchCategories}
                >
                    <Text style={styles.refreshButtonText}>🔄 Actualizar</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Cargando categorías...</Text>
                </View>
            ) : (
                <ScrollView style={styles.categoriesList}>
                    {categories.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No hay categorías disponibles</Text>
                            <Text style={styles.emptySubtext}>Crea la primera categoría para comenzar</Text>
                        </View>
                    ) : (
                        categories.map((category) => (
                            <View key={category._id} style={styles.categoryCard}>
                                <View style={styles.categoryInfo}>
                                    <Text style={styles.categoryName}>{category.name}</Text>
                                    <Text style={styles.categoryDescription}>
                                        {category.description || 'Sin descripción'}
                                    </Text>
                                    <View style={styles.categoryMeta}>
                                        <Text style={styles.categoryStatus}>
                                            {category.isActive ? '🟢 Activa' : '🔴 Inactiva'}
                                        </Text>
                                        <Text style={styles.categoryProducts}>
                                            📦 {category.productsCount || 0} productos
                                        </Text>
                                    </View>
                                </View>
                                
                                <View style={styles.categoryActions}>
                                    <TouchableOpacity
                                        style={styles.editButton}
                                        onPress={() => {
                                            setEditingCategory(category);
                                            setShowEditModal(true);
                                        }}
                                    >
                                        <Text style={styles.editButtonText}>✏️ Editar</Text>
                                    </TouchableOpacity>
                                    
                                    {userRole === 'admin' && (
                                        <>
                                            <TouchableOpacity
                                                style={styles.deleteButton}
                                                onPress={() => handleDeleteCategory(category)}
                                            >
                                                <Text style={styles.deleteButtonText}>🗑️ Eliminar</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={category.isActive ? styles.deactivateButton : styles.activateButton}
                                                onPress={() => toggleCategoryStatus(category)}
                                            >
                                                <Text style={styles.toggleButtonText}>
                                                    {category.isActive ? 'Desactivar' : 'Activar'}
                                                </Text>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </View>
                            </View>
                        ))
                    )}
                </ScrollView>
            )}

            {/* Modal para crear categoría */}
            <Modal visible={showCreateModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Nueva Categoría</Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre de la categoría"
                            value={newCategory.name}
                            onChangeText={(text) => setNewCategory({ ...newCategory, name: text })}
                        />
                        
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descripción (opcional)"
                            value={newCategory.description}
                            onChangeText={(text) => setNewCategory({ ...newCategory, description: text })}
                            multiline
                            numberOfLines={3}
                        />
                        
                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setShowCreateModal(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity
                                style={styles.saveButton}
                                onPress={handleCreateCategory}
                            >
                                <Text style={styles.saveButtonText}>Crear</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal para editar categoría */}
            <Modal visible={showEditModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Editar Categoría</Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre de la categoría"
                            value={editingCategory?.name || ''}
                            onChangeText={(text) => 
                                setEditingCategory(prev => prev ? { ...prev, name: text } : null)
                            }
                        />
                        
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descripción (opcional)"
                            value={editingCategory?.description || ''}
                            onChangeText={(text) => 
                                setEditingCategory(prev => prev ? { ...prev, description: text } : null)
                            }
                            multiline
                            numberOfLines={3}
                        />
                        
                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setShowEditModal(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity
                                style={styles.saveButton}
                                onPress={handleEditCategory}
                            >
                                <Text style={styles.saveButtonText}>Guardar</Text>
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
        backgroundColor: '#f5f7fa',
    },
    header: {
        backgroundColor: '#2196F3',
        padding: 20,
        paddingTop: 40,
    },
    backButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        padding: 8,
        borderRadius: 5,
        alignSelf: 'flex-start',
        marginBottom: 10,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    roleText: {
        fontSize: 14,
        color: '#e3f2fd',
    },
    actionsContainer: {
        flexDirection: 'row',
        padding: 15,
        gap: 10,
    },
    createButton: {
        backgroundColor: '#4CAF50',
        padding: 12,
        borderRadius: 8,
        flex: 1,
        alignItems: 'center',
    },
    createButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    refreshButton: {
        backgroundColor: '#FF9800',
        padding: 12,
        borderRadius: 8,
        minWidth: 100,
        alignItems: 'center',
    },
    refreshButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        color: '#666',
    },
    categoriesList: {
        flex: 1,
        padding: 15,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        fontSize: 18,
        color: '#666',
        marginBottom: 10,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
    },
    categoryCard: {
        backgroundColor: '#fff',
        padding: 15,
        marginBottom: 10,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    categoryInfo: {
        marginBottom: 15,
    },
    categoryName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    categoryDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 10,
    },
    categoryMeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    categoryStatus: {
        fontSize: 12,
        color: '#666',
    },
    categoryProducts: {
        fontSize: 12,
        color: '#666',
    },
    categoryActions: {
        flexDirection: 'row',
        gap: 10,
    },
    editButton: {
        backgroundColor: '#2196F3',
        padding: 8,
        borderRadius: 5,
        flex: 1,
        alignItems: 'center',
    },
    editButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    deleteButton: {
        backgroundColor: '#f44336',
        padding: 8,
        borderRadius: 5,
        flex: 1,
        alignItems: 'center',
    },
    deleteButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    activateButton: {
        backgroundColor: '#4CAF50',
        padding: 8,
        borderRadius: 6,
        marginLeft: 8,
    },
    deactivateButton: {
        backgroundColor: '#F44336',
        padding: 8,
        borderRadius: 6,
        marginLeft: 8,
    },
    toggleButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    // Estilos del modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20,
        width: '100%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        fontSize: 16,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    modalActions: {
        flexDirection: 'row',
        gap: 10,
    },
    cancelButton: {
        backgroundColor: '#6c757d',
        padding: 12,
        borderRadius: 8,
        flex: 1,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    saveButton: {
        backgroundColor: '#4CAF50',
        padding: 12,
        borderRadius: 8,
        flex: 1,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
});

export default CategoriesModule;
