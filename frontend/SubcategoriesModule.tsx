import React, { useState, useEffect } from 'react';
import { 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    StyleSheet, 
    FlatList, 
    Alert, 
    ScrollView,
    Modal,
    Dimensions,
    Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_CONFIG } from './config/api';
import { storageService } from './SRC/services/storage';

const { width, height } = Dimensions.get('window');

// Device detection
const isTablet = width >= 768;
const isDesktop = width >= 1024;
const isPhone = width < 768;

// Responsive calculations
const getResponsiveValue = (phone: number, tablet: number, desktop: number) => {
    if (isDesktop) return desktop;
    if (isTablet) return tablet;
    return phone;
};

const getColumns = () => getResponsiveValue(1, 2, 3);
const getCardWidth = () => {
    const columns = getColumns();
    const spacing = 16;
    const totalSpacing = spacing * (columns + 1);
    return (width - totalSpacing) / columns;
};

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
    theme?: {
        background: string;
        surface: string;
        primary: string;
        text: string;
        textSecondary: string;
        border: string;
    };
    fonts?: {
        regular: string;
        medium: string;
        bold: string;
        title: string;
    };
    responsiveStyles?: any;
}

export default function SubcategoriesModule({ 
    userRole, 
    onBack,
    theme = {
        background: '#f8fafc',
        surface: '#ffffff',
        primary: '#1b62fc',
        text: '#1e293b',
        textSecondary: '#64748b',
        border: '#e2e8f0'
    },
    fonts = {
        regular: Platform.OS === 'ios' ? 'System' : 'Roboto',
        medium: Platform.OS === 'ios' ? 'System' : 'Roboto-Medium', 
        bold: Platform.OS === 'ios' ? 'System' : 'Roboto-Bold',
        title: Platform.OS === 'ios' ? 'Times' : 'serif'
    },
    responsiveStyles = {}
}: SubcategoriesModuleProps) {
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState('');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    // Responsive sizes
    const responsiveSize = {
        headerHeight: getResponsiveValue(60, 70, 80),
        cardPadding: getResponsiveValue(12, 16, 20),
        fontSize: {
            title: getResponsiveValue(20, 24, 28),
            subtitle: getResponsiveValue(14, 16, 18),
            body: getResponsiveValue(14, 15, 16),
            caption: getResponsiveValue(12, 13, 14)
        },
        spacing: {
            xs: getResponsiveValue(4, 6, 8),
            sm: getResponsiveValue(8, 10, 12),
            md: getResponsiveValue(12, 16, 20),
            lg: getResponsiveValue(16, 20, 24),
            xl: getResponsiveValue(20, 24, 32)
        }
    };    useEffect(() => {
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
        setShowModal(false);
    };

    const openModal = () => {
        setShowModal(true);
    };

    const renderSubcategory = ({ item }: { item: Subcategory }) => (
        <View style={[
            styles.subcategoryCard,
            {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                width: isPhone ? '100%' : getCardWidth(),
                padding: responsiveSize.cardPadding
            }
        ]}>
            <View style={styles.subcategoryHeader}>
                <Text style={[
                    styles.subcategoryName,
                    {
                        color: theme.text,
                        fontSize: responsiveSize.fontSize.subtitle,
                        fontFamily: fonts.bold
                    }
                ]}>{item.name}</Text>
                <View style={styles.subcategoryActions}>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: theme.primary }]}
                        onPress={() => {
                            handleEdit(item);
                            setShowModal(true);
                        }}
                    >
                        <Ionicons name="pencil" size={16} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#ef4444' }]}
                        onPress={() => handleDelete(item._id)}
                    >
                        <Ionicons name="trash" size={16} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>
            
            <Text style={[
                styles.subcategoryDescription,
                {
                    color: theme.textSecondary,
                    fontSize: responsiveSize.fontSize.body,
                    fontFamily: fonts.regular
                }
            ]}>{item.description}</Text>
            
            <View style={styles.subcategoryMeta}>
                <View style={[styles.categoryTag, { backgroundColor: `${theme.primary}20` }]}>
                    <Text style={[
                        styles.categoryTagText,
                        {
                            color: theme.primary,
                            fontSize: responsiveSize.fontSize.caption,
                            fontFamily: fonts.medium
                        }
                    ]}>
                        {item.category.name}
                    </Text>
                </View>
                <Text style={[
                    styles.subcategoryDate,
                    {
                        color: theme.textSecondary,
                        fontSize: responsiveSize.fontSize.caption,
                        fontFamily: fonts.regular
                    }
                ]}>
                    {new Date(item.createdAt).toLocaleDateString()}
                </Text>
            </View>
        </View>
    );

    const renderModalForm = () => (
        <Modal
            visible={showModal}
            animationType="slide"
            transparent={true}
            onRequestClose={cancelEdit}
        >
            <View style={styles.modalOverlay}>
                <View style={[
                    styles.modalContent,
                    {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        width: getResponsiveValue(width - 40, 500, 600),
                        maxHeight: height * 0.8
                    }
                ]}>
                    {/* Modal Header */}
                    <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                        <Text style={[
                            styles.modalTitle,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.title,
                                fontFamily: fonts.bold
                            }
                        ]}>
                            {editingId ? 'Editar Subcategoría' : 'Nueva Subcategoría'}
                        </Text>
                        <TouchableOpacity
                            style={[styles.modalCloseButton, { backgroundColor: theme.border }]}
                            onPress={cancelEdit}
                        >
                            <Ionicons name="close" size={20} color={theme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Modal Body */}
                    <ScrollView style={styles.modalBody}>
                        <Text style={[
                            styles.inputLabel,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Nombre</Text>
                        <TextInput
                            style={[
                                styles.input,
                                {
                                    borderColor: theme.border,
                                    color: theme.text,
                                    fontSize: responsiveSize.fontSize.body,
                                    fontFamily: fonts.regular
                                }
                            ]}
                            placeholder="Nombre de la subcategoría"
                            placeholderTextColor={theme.textSecondary}
                            value={name}
                            onChangeText={setName}
                        />
                        
                        <Text style={[
                            styles.inputLabel,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Descripción</Text>
                        <TextInput
                            style={[
                                styles.input,
                                styles.textArea,
                                {
                                    borderColor: theme.border,
                                    color: theme.text,
                                    fontSize: responsiveSize.fontSize.body,
                                    fontFamily: fonts.regular
                                }
                            ]}
                            placeholder="Descripción de la subcategoría"
                            placeholderTextColor={theme.textSecondary}
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={3}
                        />

                        <Text style={[
                            styles.inputLabel,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Categoría</Text>
                        <View style={styles.categorySelector}>
                            {categories.map((category) => (
                                <TouchableOpacity
                                    key={category._id}
                                    style={[
                                        styles.categoryOption,
                                        {
                                            borderColor: selectedCategoryId === category._id ? theme.primary : theme.border,
                                            backgroundColor: selectedCategoryId === category._id ? `${theme.primary}10` : 'transparent'
                                        }
                                    ]}
                                    onPress={() => setSelectedCategoryId(category._id)}
                                >
                                    <Text style={[
                                        styles.categoryOptionText,
                                        {
                                            color: selectedCategoryId === category._id ? theme.primary : theme.text,
                                            fontSize: responsiveSize.fontSize.body,
                                            fontFamily: selectedCategoryId === category._id ? fonts.medium : fonts.regular
                                        }
                                    ]}>
                                        {category.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>

                    {/* Modal Actions */}
                    <View style={[styles.modalActions, { borderTopColor: theme.border }]}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelButton]}
                            onPress={cancelEdit}
                        >
                            <Text style={[
                                styles.cancelButtonText,
                                {
                                    fontSize: responsiveSize.fontSize.body,
                                    fontFamily: fonts.medium
                                }
                            ]}>Cancelar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.modalButton,
                                styles.saveButton,
                                { backgroundColor: theme.primary },
                                loading && { opacity: 0.6 }
                            ]}
                            onPress={handleSubmit}
                            disabled={loading}
                        >
                            <Text style={[
                                styles.saveButtonText,
                                {
                                    fontSize: responsiveSize.fontSize.body,
                                    fontFamily: fonts.medium
                                }
                            ]}>
                                {loading ? 'Guardando...' : (editingId ? 'Actualizar' : 'Crear')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={[
                styles.header,
                {
                    backgroundColor: theme.surface,
                    borderBottomColor: theme.border,
                    height: responsiveSize.headerHeight,
                    paddingHorizontal: responsiveSize.spacing.md
                }
            ]}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: theme.border }]}
                        onPress={onBack}
                    >
                        <Ionicons name="arrow-back" size={20} color={theme.text} />
                    </TouchableOpacity>
                    
                    <View style={styles.headerTitleContainer}>
                        <Text style={[
                            styles.headerTitle,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.title,
                                fontFamily: fonts.title
                            }
                        ]}>Subcategorías</Text>
                        <Text style={[
                            styles.headerSubtitle,
                            {
                                color: theme.textSecondary,
                                fontSize: responsiveSize.fontSize.caption,
                                fontFamily: fonts.regular
                            }
                        ]}>Gestión de subcategorías del sistema</Text>
                    </View>
                </View>
                
                <TouchableOpacity
                    style={[styles.headerButton, { backgroundColor: theme.primary }]}
                    onPress={openModal}
                >
                    <Ionicons name="add" size={20} color="#fff" />
                    {!isPhone && (
                        <Text style={[
                            styles.headerButtonText,
                            {
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Nueva</Text>
                    )}
                </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <Text style={[
                            styles.loadingText,
                            {
                                color: theme.textSecondary,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.regular
                            }
                        ]}>Cargando subcategorías...</Text>
                    </View>
                ) : subcategories.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="folder-open-outline" size={64} color={theme.textSecondary} />
                        <Text style={[
                            styles.emptyTitle,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.subtitle,
                                fontFamily: fonts.bold
                            }
                        ]}>No hay subcategorías</Text>
                        <Text style={[
                            styles.emptySubtitle,
                            {
                                color: theme.textSecondary,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.regular
                            }
                        ]}>Crea tu primera subcategoría para comenzar</Text>
                        <TouchableOpacity
                            style={[styles.emptyButton, { backgroundColor: theme.primary }]}
                            onPress={openModal}
                        >
                            <Ionicons name="add" size={20} color="#fff" />
                            <Text style={[
                                styles.emptyButtonText,
                                {
                                    fontSize: responsiveSize.fontSize.body,
                                    fontFamily: fonts.medium
                                }
                            ]}>Crear Subcategoría</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={subcategories}
                        renderItem={renderSubcategory}
                        keyExtractor={(item) => item._id}
                        numColumns={getColumns()}
                        key={`${getColumns()}-${width}`}
                        contentContainerStyle={[
                            styles.subcategoriesGrid,
                            { padding: responsiveSize.spacing.md }
                        ]}
                        columnWrapperStyle={getColumns() > 1 ? { gap: 16 } : undefined}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>

            {renderModalForm()}
        </View>
    );
}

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
    headerSubtitle: {
        opacity: 0.7,
    },
    headerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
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
    subcategoriesGrid: {
        gap: 16,
    },
    subcategoryCard: {
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    subcategoryHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    subcategoryName: {
        flex: 1,
        fontWeight: '600',
        marginRight: 8,
    },
    subcategoryActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    subcategoryDescription: {
        marginBottom: 12,
        lineHeight: 20,
    },
    subcategoryMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    categoryTag: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    categoryTagText: {
        fontWeight: '500',
    },
    subcategoryDate: {
        opacity: 0.7,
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
        flex: 1,
    },
    modalCloseButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 16,
    },
    modalBody: {
        padding: 20,
        maxHeight: 400,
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
        marginBottom: 16,
        fontSize: 16,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    categorySelector: {
        gap: 8,
    },
    categoryOption: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 8,
    },
    categoryOptionText: {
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
