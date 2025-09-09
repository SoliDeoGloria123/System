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

interface Category {
    _id: string;
    name: string;
    description: string;
    isActive: boolean;
    productsCount?: number;
}

interface ModernCategoriesModuleProps {
    userRole: string;
    onBack: () => void;
    theme: any;
    isDark: boolean;
    responsiveStyles: any;
    fonts: any;
}

// Sistema responsivo
const { width, height } = Dimensions.get('window');

const getResponsiveLayout = () => {
    // Escala más conservadora - limitamos el crecimiento en pantallas grandes
    const scale = (size: number) => {
        const baseScale = width / 375;
        // Limitamos el scaling máximo a 1.3x para evitar elementos demasiado grandes
        const limitedScale = Math.min(baseScale, 1.3);
        return limitedScale * size;
    };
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
        // Tipografía responsiva más conservadora
        titleSize: device.isPhone ? 18 : device.isTablet ? 20 : 22,
        subtitleSize: device.isPhone ? 14 : device.isTablet ? 16 : 18,
        bodySize: device.isPhone ? 13 : device.isTablet ? 14 : 15,
        captionSize: device.isPhone ? 11 : device.isTablet ? 12 : 13,
        
        // Espaciado más compacto
        containerPadding: device.isPhone ? 12 : device.isTablet ? 16 : 18,
        cardPadding: device.isPhone ? 12 : device.isTablet ? 14 : 16,
        itemSpacing: device.isPhone ? 6 : device.isTablet ? 8 : 10,
        
        // Layout más compacto
        headerHeight: device.isPhone ? 55 : device.isTablet ? 60 : 65,
        cardMinHeight: device.isPhone ? 110 : device.isTablet ? 120 : 130,
        buttonHeight: device.isPhone ? 42 : device.isTablet ? 44 : 46,
        inputHeight: device.isPhone ? 42 : device.isTablet ? 44 : 46,
        
        // Grid optimizado
        numColumns: device.isDesktop ? 4 : device.isTablet ? 3 : 2, // Más columnas para mejor uso del espacio
        modalWidth: device.isPhone ? width * 0.95 : device.isTablet ? width * 0.75 : 550, // Modal más pequeño
    };
};

const ModernCategoriesModule: React.FC<ModernCategoriesModuleProps> = ({ 
    userRole, 
    onBack, 
    theme,
    isDark,
    responsiveStyles,
    fonts 
}) => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [newCategory, setNewCategory] = useState({
        name: '',
        description: '',
    });

    const layout = getResponsiveLayout();

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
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
        }

        try {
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
        }

        try {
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
        try {
            const token = await storageService.getItem('token');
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

    const renderCategoryCard = (category: Category, index: number) => (
        <View key={category._id} style={[
            styles.categoryCard,
            {
                backgroundColor: theme.cardBackground,
                borderColor: theme.cardBorder,
                marginHorizontal: layout.device.isDesktop ? layout.itemSpacing / 2 : 0,
                width: layout.device.isDesktop ? 
                    (width - (layout.containerPadding * 2) - (layout.itemSpacing * (layout.numColumns - 1))) / layout.numColumns 
                    : '100%',
                minHeight: layout.cardMinHeight,
                padding: layout.cardPadding,
            }
        ]}>
            <View style={styles.categoryHeader}>
                <View style={[styles.categoryIcon, { backgroundColor: `${theme.primary}20` }]}>
                    <Ionicons name="folder" size={24} color={theme.primary} />
                </View>
                <View style={styles.categoryStatus}>
                    <View style={[
                        styles.statusBadge,
                        { backgroundColor: category.isActive ? '#10b981' : '#ef4444' }
                    ]}>
                        <Text style={[styles.statusText, { fontSize: layout.captionSize }]}>
                            {category.isActive ? 'Activa' : 'Inactiva'}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.categoryContent}>
                <Text style={[
                    styles.categoryName,
                    { 
                        color: theme.text,
                        fontSize: layout.subtitleSize,
                        fontFamily: fonts.semiBold,
                        fontWeight: '600',
                    }
                ]}>
                    {category.name}
                </Text>
                
                <Text style={[
                    styles.categoryDescription,
                    { 
                        color: theme.textSecondary,
                        fontSize: layout.bodySize,
                        fontFamily: fonts.regular,
                    }
                ]}>
                    {category.description || 'Sin descripción'}
                </Text>

                <View style={styles.categoryStats}>
                    <View style={styles.statItem}>
                        <Ionicons name="cube" size={16} color={theme.textMuted} />
                        <Text style={[
                            styles.statText,
                            { 
                                color: theme.textMuted,
                                fontSize: layout.captionSize,
                                fontFamily: fonts.regular,
                            }
                        ]}>
                            {category.productsCount || 0} productos
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.categoryActions}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.editButton, { height: layout.buttonHeight * 0.8 }]}
                    onPress={() => {
                        setEditingCategory(category);
                        setShowEditModal(true);
                    }}
                >
                    <Ionicons name="create" size={18} color="#fff" />
                    <Text style={[styles.actionButtonText, { fontSize: layout.captionSize }]}>
                        Editar
                    </Text>
                </TouchableOpacity>
                
                {userRole === 'admin' && (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.deleteButton, { height: layout.buttonHeight * 0.8 }]}
                        onPress={() => handleDeleteCategory(category)}
                    >
                        <Ionicons name="trash" size={18} color="#fff" />
                        <Text style={[styles.actionButtonText, { fontSize: layout.captionSize }]}>
                            Eliminar
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    const renderModal = (visible: boolean, onClose: () => void, title: string, onSave: () => void) => {
        const isEdit = visible === showEditModal;
        const currentName = isEdit ? (editingCategory?.name || '') : newCategory.name;
        const currentDescription = isEdit ? (editingCategory?.description || '') : newCategory.description;

        return (
            <Modal visible={visible} animationType="fade" transparent>
                <View style={styles.modalOverlay}>
                    <View style={[
                        styles.modalContent,
                        { 
                            backgroundColor: theme.surface,
                            borderColor: theme.border,
                            width: layout.modalWidth,
                        }
                    ]}>
                        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                            <Text style={[
                                styles.modalTitle,
                                { 
                                    color: theme.text,
                                    fontSize: layout.titleSize,
                                    fontFamily: fonts.semiBold,
                                    fontWeight: '600',
                                }
                            ]}>
                                {title}
                            </Text>
                            <TouchableOpacity onPress={onClose}>
                                <Ionicons name="close" size={24} color={theme.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalBody}>
                            <View style={styles.inputContainer}>
                                <Text style={[
                                    styles.inputLabel,
                                    { 
                                        color: theme.text,
                                        fontSize: layout.bodySize,
                                        fontFamily: fonts.medium,
                                        fontWeight: '500',
                                    }
                                ]}>
                                    Nombre de la categoría *
                                </Text>
                                <TextInput
                                    style={[
                                        styles.input,
                                        { 
                                            backgroundColor: theme.background,
                                            borderColor: theme.border,
                                            color: theme.text,
                                            fontSize: layout.bodySize,
                                            height: layout.inputHeight,
                                        }
                                    ]}
                                    placeholder="Ingresa el nombre de la categoría"
                                    placeholderTextColor={theme.textMuted}
                                    value={currentName}
                                    onChangeText={(text) => {
                                        if (isEdit) {
                                            setEditingCategory(prev => prev ? { ...prev, name: text } : null);
                                        } else {
                                            setNewCategory({ ...newCategory, name: text });
                                        }
                                    }}
                                />
                            </View>
                            
                            <View style={styles.inputContainer}>
                                <Text style={[
                                    styles.inputLabel,
                                    { 
                                        color: theme.text,
                                        fontSize: layout.bodySize,
                                        fontFamily: fonts.medium,
                                        fontWeight: '500',
                                    }
                                ]}>
                                    Descripción (opcional)
                                </Text>
                                <TextInput
                                    style={[
                                        styles.input,
                                        styles.textArea,
                                        { 
                                            backgroundColor: theme.background,
                                            borderColor: theme.border,
                                            color: theme.text,
                                            fontSize: layout.bodySize,
                                        }
                                    ]}
                                    placeholder="Describe brevemente la categoría"
                                    placeholderTextColor={theme.textMuted}
                                    value={currentDescription}
                                    onChangeText={(text) => {
                                        if (isEdit) {
                                            setEditingCategory(prev => prev ? { ...prev, description: text } : null);
                                        } else {
                                            setNewCategory({ ...newCategory, description: text });
                                        }
                                    }}
                                    multiline
                                    numberOfLines={3}
                                    textAlignVertical="top"
                                />
                            </View>
                        </View>
                        
                        <View style={[styles.modalActions, { borderTopColor: theme.border }]}>
                            <TouchableOpacity
                                style={[
                                    styles.modalButton,
                                    styles.cancelButton,
                                    { height: layout.buttonHeight }
                                ]}
                                onPress={onClose}
                            >
                                <Text style={[
                                    styles.cancelButtonText,
                                    { fontSize: layout.bodySize, fontFamily: fonts.medium }
                                ]}>
                                    Cancelar
                                </Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity
                                style={[
                                    styles.modalButton,
                                    styles.saveButton,
                                    { height: layout.buttonHeight }
                                ]}
                                onPress={onSave}
                            >
                                <Text style={[
                                    styles.saveButtonText,
                                    { fontSize: layout.bodySize, fontFamily: fonts.medium }
                                ]}>
                                    {isEdit ? 'Guardar' : 'Crear'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={[
                styles.header,
                { 
                    backgroundColor: theme.surface,
                    borderBottomColor: theme.border,
                    paddingHorizontal: layout.containerPadding,
                    height: layout.headerHeight,
                }
            ]}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: theme.surfaceSecondary }]}
                        onPress={onBack}
                    >
                        <Ionicons name="arrow-back" size={20} color={theme.text} />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={[
                            styles.headerTitle,
                            { 
                                color: theme.text,
                                fontSize: layout.titleSize,
                                fontFamily: fonts.semiBold,
                                fontWeight: '600',
                            }
                        ]}>
                            Gestión de{' '}
                            <Text style={[
                                styles.headerTitleItalic,
                                { 
                                    fontFamily: fonts.serifItalic,
                                    fontStyle: 'italic',
                                }
                            ]}>
                                Categorías
                            </Text>
                        </Text>
                        <Text style={[
                            styles.headerSubtitle,
                            { 
                                color: theme.textSecondary,
                                fontSize: layout.captionSize,
                                fontFamily: fonts.regular,
                            }
                        ]}>
                            Rol: {userRole === 'admin' ? 'Administrador' : 'Coordinador'}
                        </Text>
                    </View>
                </View>

                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={[
                            styles.headerButton,
                            { backgroundColor: theme.primary, height: layout.buttonHeight }
                        ]}
                        onPress={() => setShowCreateModal(true)}
                    >
                        <Ionicons name="add" size={20} color="#fff" />
                        {layout.device.isLarge && (
                            <Text style={[styles.headerButtonText, { fontSize: layout.bodySize }]}>
                                Nueva
                            </Text>
                        )}
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                        style={[
                            styles.refreshButton,
                            { backgroundColor: theme.surfaceSecondary, height: layout.buttonHeight }
                        ]}
                        onPress={fetchCategories}
                    >
                        <Ionicons name="refresh" size={20} color={theme.text} />
                    </TouchableOpacity>
                </View>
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
                                color: theme.textSecondary,
                                fontSize: layout.bodySize,
                                fontFamily: fonts.regular,
                            }
                        ]}>
                            Cargando categorías...
                        </Text>
                    </View>
                ) : categories.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="folder-open" size={64} color={theme.textMuted} />
                        <Text style={[
                            styles.emptyTitle,
                            { 
                                color: theme.text,
                                fontSize: layout.subtitleSize,
                                fontFamily: fonts.medium,
                            }
                        ]}>
                            No hay categorías
                        </Text>
                        <Text style={[
                            styles.emptySubtitle,
                            { 
                                color: theme.textSecondary,
                                fontSize: layout.bodySize,
                                fontFamily: fonts.regular,
                            }
                        ]}>
                            Crea la primera categoría para comenzar
                        </Text>
                        <TouchableOpacity
                            style={[
                                styles.emptyButton, 
                                { 
                                    backgroundColor: theme.primary,
                                    height: layout.buttonHeight,
                                }
                            ]}
                            onPress={() => setShowCreateModal(true)}
                        >
                            <Ionicons name="add" size={20} color="#fff" />
                            <Text style={[styles.emptyButtonText, { fontSize: layout.bodySize }]}>
                                Crear Categoría
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={[
                        styles.categoriesGrid,
                        { 
                            flexDirection: layout.device.isDesktop ? 'row' : 'column',
                            flexWrap: layout.device.isDesktop ? 'wrap' : 'nowrap',
                        }
                    ]}>
                        {categories.map(renderCategoryCard)}
                    </View>
                )}
            </ScrollView>

            {/* Modals */}
            {renderModal(
                showCreateModal,
                () => setShowCreateModal(false),
                'Nueva Categoría',
                handleCreateCategory
            )}

            {renderModal(
                showEditModal,
                () => setShowEditModal(false),
                'Editar Categoría',
                handleEditCategory
            )}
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
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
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
    refreshButton: {
        width: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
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
    categoriesGrid: {
        gap: 16,
    },
    categoryCard: {
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    categoryIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoryStatus: {
        alignItems: 'flex-end',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: '#fff',
        fontWeight: '500',
    },
    categoryContent: {
        marginBottom: 16,
    },
    categoryName: {
        fontWeight: '600',
        marginBottom: 4,
    },
    categoryDescription: {
        marginBottom: 12,
        lineHeight: 20,
    },
    categoryStats: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
    },
    categoryActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        borderRadius: 6,
        gap: 4,
    },
    editButton: {
        backgroundColor: '#1b62fc',
    },
    deleteButton: {
        backgroundColor: '#ef4444',
    },
    actionButtonText: {
        color: '#fff',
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
    inputContainer: {
        marginBottom: 16,
    },
    inputLabel: {
        fontWeight: '500',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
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

export default ModernCategoriesModule;
