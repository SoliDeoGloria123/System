import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { API_CONFIG } from './config/api';
import storageService from './SRC/services/storage-simple';

interface Subcategory {
    _id: string;
    name: string;
    description: string;
    category: {
        _id: string;
        name: string;
    };
    createdAt: string;
}

interface Category {
    _id: string;
    name: string;
    description: string;
}

interface SubcategoriesModuleProps {
    userRole: string;
    onBack: () => void;
}

export default function SubcategoriesModule({ userRole, onBack }: SubcategoriesModuleProps) {
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState('');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);    useEffect(() => {
        fetchSubcategories();
        fetchCategories();
    }, []);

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
                setSubcategories(data.data);
            }
        } catch (error) {
            console.error('Error fetching subcategories:', error);
            Alert.alert('Error', 'Error al cargar subcategorías');
        }
    };    const fetchCategories = async () => {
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
                setCategories(data.data);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            Alert.alert('Error', 'Error al cargar categorías');
        }
    };

    const handleSubmit = async () => {
        if (!name.trim() || !description.trim() || !selectedCategoryId) {
            Alert.alert('Error', 'Por favor completa todos los campos');
            return;
        }        setLoading(true);
        try {
            const token = await storageService.getItem('token');
            const url = editingId 
                ? `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}/${editingId}`
                : `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}`;
            
            const method = editingId ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    name: name.trim(), 
                    description: description.trim(),
                    category: selectedCategoryId
                }),
            });

            const data = await response.json();
            
            if (data.success) {
                Alert.alert('Éxito', editingId ? 'Subcategoría actualizada' : 'Subcategoría creada');
                setName('');
                setDescription('');
                setSelectedCategoryId('');
                setEditingId(null);
                fetchSubcategories();
            } else {
                Alert.alert('Error', data.message || 'Error al procesar la solicitud');
            }
        } catch (error) {
            console.error('Error:', error);
            Alert.alert('Error', 'Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (subcategory: Subcategory) => {
        setName(subcategory.name);
        setDescription(subcategory.description);
        setSelectedCategoryId(subcategory.category._id);
        setEditingId(subcategory._id);
    };

    const handleDelete = async (id: string) => {
        Alert.alert(
            'Confirmar eliminación',
            '¿Estás seguro de que quieres eliminar esta subcategoría?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {                    text: 'Eliminar', 
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const token = await storageService.getItem('token');
                            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}/${id}`, {
                                method: 'DELETE',
                                headers: {
                                    'Authorization': `Bearer ${token}`,
                                    'Content-Type': 'application/json',
                                },
                            });

                            const data = await response.json();
                            
                            if (data.success) {
                                Alert.alert('Éxito', 'Subcategoría eliminada');
                                fetchSubcategories();
                            } else {
                                Alert.alert('Error', data.message || 'Error al eliminar');
                            }
                        } catch (error) {
                            console.error('Error:', error);
                            Alert.alert('Error', 'Error de conexión');
                        }
                    }
                }
            ]
        );
    };

    const cancelEdit = () => {
        setName('');
        setDescription('');
        setSelectedCategoryId('');
        setEditingId(null);
    };

    const renderSubcategory = ({ item }: { item: Subcategory }) => (
        <View style={styles.itemContainer}>
            <View style={styles.itemContent}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDescription}>{item.description}</Text>
                <Text style={styles.itemCategory}>Categoría: {item.category.name}</Text>
                <Text style={styles.itemDate}>
                    Creado: {new Date(item.createdAt).toLocaleDateString()}
                </Text>
            </View>
            <View style={styles.itemActions}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(item)}
                >
                    <Text style={styles.buttonText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item._id)}
                >
                    <Text style={styles.buttonText}>Eliminar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderCategorySelector = () => (
        <View style={styles.selectorContainer}>
            <Text style={styles.selectorLabel}>Seleccionar Categoría:</Text>
            <View style={styles.categoryButtons}>
                {categories.map((category) => (
                    <TouchableOpacity
                        key={category._id}
                        style={[
                            styles.categoryButton,
                            selectedCategoryId === category._id && styles.selectedCategoryButton
                        ]}
                        onPress={() => setSelectedCategoryId(category._id)}
                    >
                        <Text style={[
                            styles.categoryButtonText,
                            selectedCategoryId === category._id && styles.selectedCategoryButtonText
                        ]}>
                            {category.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Text style={styles.backButtonText}>← Volver</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Gestión de Subcategorías</Text>
            </View>

            <ScrollView style={styles.formContainer}>
                <Text style={styles.formTitle}>
                    {editingId ? 'Editar Subcategoría' : 'Nueva Subcategoría'}
                </Text>
                
                <TextInput
                    style={styles.input}
                    placeholder="Nombre de la subcategoría"
                    value={name}
                    onChangeText={setName}
                />
                
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Descripción"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={3}
                />

                {renderCategorySelector()}

                <View style={styles.formButtons}>
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.disabledButton]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        <Text style={styles.submitButtonText}>
                            {loading ? 'Procesando...' : (editingId ? 'Actualizar' : 'Crear')}
                        </Text>
                    </TouchableOpacity>
                    
                    {editingId && (
                        <TouchableOpacity style={styles.cancelButton} onPress={cancelEdit}>
                            <Text style={styles.cancelButtonText}>Cancelar</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>

            <View style={styles.listContainer}>
                <Text style={styles.listTitle}>Subcategorías ({subcategories.length})</Text>
                <FlatList
                    data={subcategories}
                    renderItem={renderSubcategory}
                    keyExtractor={(item) => item._id}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2196F3',
        padding: 16,
        paddingTop: 50,
    },
    backButton: {
        marginRight: 16,
        padding: 8,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        flex: 1,
    },
    formContainer: {
        backgroundColor: '#fff',
        margin: 16,
        padding: 16,
        borderRadius: 8,
        elevation: 2,
        maxHeight: 400,
    },
    formTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
        fontSize: 16,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    selectorContainer: {
        marginBottom: 16,
    },
    selectorLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    categoryButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryButton: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    selectedCategoryButton: {
        backgroundColor: '#2196F3',
        borderColor: '#2196F3',
    },
    categoryButtonText: {
        color: '#333',
        fontSize: 14,
    },
    selectedCategoryButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    formButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    submitButton: {
        flex: 1,
        backgroundColor: '#4CAF50',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelButton: {
        flex: 1,
        backgroundColor: '#ff9800',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabledButton: {
        opacity: 0.6,
    },
    listContainer: {
        flex: 1,
        backgroundColor: '#fff',
        margin: 16,
        marginTop: 0,
        padding: 16,
        borderRadius: 8,
        elevation: 2,
    },
    listTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#333',
    },
    itemContainer: {
        backgroundColor: '#f9f9f9',
        padding: 16,
        borderRadius: 8,
        marginBottom: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#2196F3',
    },
    itemContent: {
        marginBottom: 12,
    },
    itemName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    itemDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    itemCategory: {
        fontSize: 14,
        color: '#2196F3',
        fontWeight: 'bold',
        marginBottom: 4,
    },
    itemDate: {
        fontSize: 12,
        color: '#999',
    },
    itemActions: {
        flexDirection: 'row',
        gap: 8,
    },
    editButton: {
        flex: 1,
        backgroundColor: '#ff9800',
        padding: 8,
        borderRadius: 6,
        alignItems: 'center',
    },
    deleteButton: {
        flex: 1,
        backgroundColor: '#f44336',
        padding: 8,
        borderRadius: 6,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
