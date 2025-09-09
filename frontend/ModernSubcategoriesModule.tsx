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

interface Subcategory {
    _id: string;
    name: string;
    description: string;
    categoryId: string;
    categoryName?: string;
    status: 'active' | 'inactive';
    productsCount?: number;
    createdAt: string;
    updatedAt: string;
}

interface Category {
    _id: string;
    name: string;
    status: 'active' | 'inactive';
}

interface ModernSubcategoriesModuleProps {
    userRole: 'admin' | 'coordinador';
    onBack: () => void;
}

// Modern Header Component
const ModernHeader: React.FC<{
    onBack: () => void;
    onAdd: () => void;
    userRole: string;
    subcategoriesCount: number;
}> = ({ onBack, onAdd, userRole, subcategoriesCount }) => {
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
                            <Text style={styles.headerTitleHighlight}>Subcategorías</Text>
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            {subcategoriesCount} subcategorías organizadas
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
                            <Ionicons name="folder-open" size={20} color="#1b62fc" />
                            <Text style={styles.addButtonText}>Nueva Subcategoría</Text>
                        </View>
                    </ModernButton>
                </View>
            </View>
        </View>
    );
};

// Modern Subcategory Card Component
const ModernSubcategoryCard: React.FC<{
    subcategory: Subcategory;
    onEdit: (subcategory: Subcategory) => void;
    onDelete?: (subcategoryId: string) => void;
    onToggleStatus: (subcategoryId: string, currentStatus: string) => void;
    userRole: string;
}> = ({ subcategory, onEdit, onDelete, onToggleStatus, userRole }) => {
    const { colors } = useTheme();

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'active': return 'success';
            case 'inactive': return 'error';
            default: return 'warning';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'active': return 'ACTIVA';
            case 'inactive': return 'INACTIVA';
            default: return 'DESCONOCIDA';
        }
    };

    const getSubcategoryIcon = () => {
        const icons = ['folder-open', 'albums', 'grid', 'list', 'bookmark', 'pricetag'];
        const hash = subcategory.name.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
        return icons[hash % icons.length];
    };

    const getSubcategoryGradient = () => {
        const gradients = [
            { from: '#1b62fc', to: '#6366f1' },
            { from: '#10b981', to: '#059669' },
            { from: '#f59e0b', to: '#d97706' },
            { from: '#ef4444', to: '#dc2626' },
            { from: '#8b5cf6', to: '#7c3aed' },
            { from: '#06b6d4', to: '#0891b2' },
        ];
        const hash = subcategory.name.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
        return gradients[hash % gradients.length];
    };

    const gradient = getSubcategoryGradient();

    return (
        <ModernCard variant="glass" style={styles.subcategoryCard}>
            {/* Subcategory Header */}
            <View style={styles.cardHeader}>
                <View style={styles.subcategoryInfo}>
                    <View style={[styles.iconContainer, { 
                        backgroundColor: `${gradient.from}20`,
                        borderColor: `${gradient.from}40`
                    }]}>
                        <Ionicons 
                            name={getSubcategoryIcon() as any} 
                            size={24} 
                            color={gradient.from} 
                        />
                    </View>
                    
                    <View style={styles.subcategoryDetails}>
                        <View style={styles.subcategoryTitleRow}>
                            <Text style={styles.subcategoryName} numberOfLines={1}>
                                {subcategory.name}
                            </Text>
                            <ModernBadge variant={getStatusVariant(subcategory.status)} size="sm">
                                {getStatusText(subcategory.status)}
                            </ModernBadge>
                        </View>
                        
                        <Text style={styles.categoryName} numberOfLines={1}>
                            📂 {subcategory.categoryName || 'Sin categoría'}
                        </Text>
                        
                        {subcategory.description && (
                            <Text style={styles.subcategoryDescription} numberOfLines={2}>
                                {subcategory.description}
                            </Text>
                        )}
                    </View>
                </View>
            </View>
            
            {/* Subcategory Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <View style={styles.statIconContainer}>
                        <Ionicons name="cube" size={16} color="#1b62fc" />
                    </View>
                    <Text style={styles.statValue}>
                        {subcategory.productsCount || 0}
                    </Text>
                    <Text style={styles.statLabel}>Productos</Text>
                </View>
                
                <View style={styles.statDivider} />
                
                <View style={styles.statItem}>
                    <View style={styles.statIconContainer}>
                        <Ionicons name="calendar" size={16} color="#6366f1" />
                    </View>
                    <Text style={styles.statValue}>
                        {new Date(subcategory.createdAt).toLocaleDateString('es', { 
                            day: 'numeric',
                            month: 'short'
                        })}
                    </Text>
                    <Text style={styles.statLabel}>Creada</Text>
                </View>
                
                <View style={styles.statDivider} />
                
                <View style={styles.statItem}>
                    <View style={styles.statIconContainer}>
                        <Ionicons name="time" size={16} color="#10b981" />
                    </View>
                    <Text style={styles.statValue}>
                        {new Date(subcategory.updatedAt).toLocaleDateString('es', { 
                            day: 'numeric',
                            month: 'short'
                        })}
                    </Text>
                    <Text style={styles.statLabel}>Actualizada</Text>
                </View>
            </View>
            
            {/* Subcategory Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>Utilización</Text>
                    <Text style={styles.progressValue}>
                        {subcategory.productsCount || 0} productos
                    </Text>
                </View>
                <View style={styles.progressBar}>
                    <View 
                        style={[
                            styles.progressFill,
                            { 
                                width: `${Math.min((subcategory.productsCount || 0) * 10, 100)}%`,
                                backgroundColor: gradient.from 
                            }
                        ]} 
                    />
                </View>
            </View>
            
            {/* Action Buttons */}
            <View style={styles.cardActions}>
                <ModernButton
                    variant="outline"
                    size="sm"
                    onPress={() => onEdit(subcategory)}
                    style={styles.actionButton}
                >
                    <Ionicons name="pencil" size={16} color="white" />
                </ModernButton>
                
                <ModernButton
                    variant="outline"
                    size="sm"
                    onPress={() => onToggleStatus(subcategory._id, subcategory.status)}
                    style={styles.toggleButton}
                >
                    <Ionicons 
                        name={subcategory.status === 'active' ? "pause" : "play"} 
                        size={16} 
                        color={subcategory.status === 'active' ? "#f59e0b" : "#10b981"} 
                    />
                </ModernButton>
                
                {userRole === 'admin' && onDelete && (
                    <ModernButton
                        variant="outline"
                        size="sm"
                        onPress={() => onDelete(subcategory._id)}
                        style={styles.deleteButton}
                    >
                        <Ionicons name="trash" size={16} color="#ef4444" />
                    </ModernButton>
                )}
            </View>
        </ModernCard>
    );
};

// Modern Subcategory Modal (Create/Edit)
const ModernSubcategoryModal: React.FC<{
    visible: boolean;
    onClose: () => void;
    onSave: (subcategoryData: any) => void;
    editingSubcategory?: Subcategory | null;
    categories: Category[];
    loading: boolean;
}> = ({ visible, onClose, onSave, editingSubcategory, categories, loading }) => {
    const { colors } = useTheme();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        categoryId: '',
    });

    useEffect(() => {
        if (editingSubcategory) {
            setFormData({
                name: editingSubcategory.name,
                description: editingSubcategory.description,
                categoryId: editingSubcategory.categoryId,
            });
        } else {
            setFormData({
                name: '',
                description: '',
                categoryId: '',
            });
        }
    }, [editingSubcategory, visible]);

    const handleSave = () => {
        if (!formData.name.trim()) {
            Alert.alert('Error', 'El nombre de la subcategoría es requerido');
            return;
        }
        if (!formData.categoryId) {
            Alert.alert('Error', 'Debe seleccionar una categoría');
            return;
        }

        const processedData = {
            name: formData.name.trim(),
            description: formData.description.trim(),
            categoryId: formData.categoryId,
        };

        onSave(processedData);
    };

    const activeCategories = categories.filter(cat => cat.status === 'active');

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    <ModernCard variant="default" style={styles.modalCard}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingSubcategory ? 'Editar' : 'Nueva'}{' '}
                                <Text style={styles.modalTitleHighlight}>Subcategoría</Text>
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
                                Información <Text style={styles.sectionTitleHighlight}>Principal</Text>
                            </Text>
                            
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>
                                    Nombre de la <Text style={styles.formLabelHighlight}>Subcategoría</Text>
                                </Text>
                                <TextInput
                                    style={styles.modernInput}
                                    placeholder="Ej: Smartphones, Laptops, Accesorios..."
                                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                    value={formData.name}
                                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                                />
                            </View>
                            
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>
                                    Categoría <Text style={styles.formLabelHighlight}>Principal</Text>
                                </Text>
                                <View style={styles.pickerContainer}>
                                    <Picker
                                        selectedValue={formData.categoryId}
                                        onValueChange={(value: string) => setFormData({ ...formData, categoryId: value })}
                                        style={styles.modernPicker}
                                    >
                                        <Picker.Item label="Seleccionar categoría" value="" />
                                        {activeCategories.map(category => (
                                            <Picker.Item key={category._id} label={category.name} value={category._id} />
                                        ))}
                                    </Picker>
                                </View>
                                {activeCategories.length === 0 && (
                                    <Text style={styles.helperText}>
                                        No hay categorías activas. Cree una categoría primero.
                                    </Text>
                                )}
                            </View>
                            
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>
                                    <Text style={styles.formLabelHighlight}>Descripción</Text>
                                    <Text style={styles.optionalText}> (opcional)</Text>
                                </Text>
                                <TextInput
                                    style={[styles.modernInput, styles.textAreaInput]}
                                    placeholder="Describe brevemente esta subcategoría..."
                                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                    value={formData.description}
                                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                                    multiline
                                    numberOfLines={3}
                                />
                            </View>
                            
                            {/* Guidelines */}
                            <View style={styles.guidelinesContainer}>
                                <Text style={styles.guidelinesTitle}>
                                    💡 <Text style={styles.guidelinesHighlight}>Consejos</Text>
                                </Text>
                                <Text style={styles.guidelinesText}>
                                    • Usa nombres descriptivos y específicos{'\n'}
                                    • Evita crear subcategorías muy similares{'\n'}
                                    • Considera la organización de productos futuros
                                </Text>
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
                                disabled={loading || activeCategories.length === 0}
                                style={styles.modalSaveButton}
                            >
                                <Text style={styles.saveButtonText}>
                                    {editingSubcategory ? 'Actualizar' : 'Crear'} Subcategoría
                                </Text>
                            </ModernButton>
                        </View>
                    </ModernCard>
                </View>
            </View>
        </Modal>
    );
};

// Main Modern Subcategories Module
const ModernSubcategoriesModuleContent: React.FC<ModernSubcategoriesModuleProps> = ({
    userRole,
    onBack
}) => {
    const { colors } = useTheme();
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        await Promise.all([
            fetchSubcategories(),
            fetchCategories()
        ]);
    };

    const fetchSubcategories = async () => {
        try {
            setLoading(true);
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
            } else {
                Alert.alert('Error', 'No se pudieron cargar las subcategorías');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error fetching subcategories:', error);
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

    const handleCreateSubcategory = async (subcategoryData: any) => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(subcategoryData),
            });

            if (response.ok) {
                Alert.alert('Éxito', 'Subcategoría creada correctamente');
                setShowCreateModal(false);
                fetchSubcategories();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo crear la subcategoría');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error creating subcategory:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditSubcategory = async (subcategoryData: any) => {
        if (!editingSubcategory) return;
        
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(
                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}/${editingSubcategory._id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(subcategoryData),
                }
            );

            if (response.ok) {
                Alert.alert('Éxito', 'Subcategoría actualizada correctamente');
                setShowEditModal(false);
                setEditingSubcategory(null);
                fetchSubcategories();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo actualizar la subcategoría');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error updating subcategory:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSubcategory = async (subcategoryId: string) => {
        if (userRole !== 'admin') {
            Alert.alert('Sin Permisos', 'Solo los administradores pueden eliminar subcategorías');
            return;
        }

        Alert.alert(
            'Confirmar Eliminación',
            '¿Estás seguro que deseas eliminar esta subcategoría? Esta acción no se puede deshacer y podría afectar a los productos asociados.',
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
                                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}/${subcategoryId}`,
                                {
                                    method: 'DELETE',
                                    headers: {
                                        'Authorization': `Bearer ${token}`,
                                    },
                                }
                            );

                            if (response.ok) {
                                Alert.alert('Éxito', 'Subcategoría eliminada correctamente');
                                fetchSubcategories();
                            } else {
                                const errorData = await response.json();
                                Alert.alert('Error', errorData.message || 'No se pudo eliminar la subcategoría');
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Error de conexión');
                            console.error('Error deleting subcategory:', error);
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const handleToggleStatus = async (subcategoryId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(
                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}/${subcategoryId}`,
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
                Alert.alert('Éxito', `Subcategoría ${newStatus === 'active' ? 'activada' : 'desactivada'} correctamente`);
                fetchSubcategories();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo cambiar el estado');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error toggling subcategory status:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter subcategories based on search, status filter, and category filter
    const filteredSubcategories = subcategories.filter(subcategory => {
        const matchesSearch = subcategory.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            subcategory.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (subcategory.categoryName && subcategory.categoryName.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesStatus = activeFilter === 'all' || subcategory.status === activeFilter;
        const matchesCategory = selectedCategory === 'all' || subcategory.categoryId === selectedCategory;
        
        return matchesSearch && matchesStatus && matchesCategory;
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
                    subcategoriesCount={subcategories.length}
                />
                
                {/* Search and Filters */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color="rgba(255, 255, 255, 0.6)" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar subcategorías..."
                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                    
                    <View style={styles.filtersRow}>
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
                                    Todas
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.filterButton, activeFilter === 'active' && styles.filterButtonActive]}
                                onPress={() => setActiveFilter('active')}
                            >
                                <Text style={[styles.filterText, activeFilter === 'active' && styles.filterTextActive]}>
                                    Activas
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.filterButton, activeFilter === 'inactive' && styles.filterButtonActive]}
                                onPress={() => setActiveFilter('inactive')}
                            >
                                <Text style={[styles.filterText, activeFilter === 'inactive' && styles.filterTextActive]}>
                                    Inactivas
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                        
                        <View style={styles.categoryFilter}>
                            <Picker
                                selectedValue={selectedCategory}
                                onValueChange={(value: string) => setSelectedCategory(value)}
                                style={styles.categoryPicker}
                            >
                                <Picker.Item label="Todas las categorías" value="all" />
                                {categories.map(category => (
                                    <Picker.Item key={category._id} label={category.name} value={category._id} />
                                ))}
                            </Picker>
                        </View>
                    </View>
                </View>
                
                {/* Subcategories List */}
                <ScrollView 
                    style={styles.subcategoriesList}
                    contentContainerStyle={styles.subcategoriesListContent}
                    showsVerticalScrollIndicator={false}
                >
                    {loading ? (
                        <ModernCard variant="glass" style={styles.loadingCard}>
                            <Text style={styles.loadingText}>Cargando subcategorías...</Text>
                        </ModernCard>
                    ) : filteredSubcategories.length === 0 ? (
                        <ModernCard variant="glass" style={styles.emptyCard}>
                            <Ionicons name="folder-open" size={48} color="rgba(255, 255, 255, 0.3)" />
                            <Text style={styles.emptyTitle}>
                                No hay <Text style={styles.emptyHighlight}>Subcategorías</Text>
                            </Text>
                            <Text style={styles.emptyDescription}>
                                {searchQuery || activeFilter !== 'all' || selectedCategory !== 'all' ? 
                                    'No se encontraron subcategorías con los filtros aplicados' :
                                    'Crea tu primera subcategoría para organizar mejor tus productos'
                                }
                            </Text>
                            {!searchQuery && activeFilter === 'all' && selectedCategory === 'all' && categories.length === 0 && (
                                <Text style={styles.emptySubtitle}>
                                    💡 Primero necesitas crear al menos una categoría
                                </Text>
                            )}
                        </ModernCard>
                    ) : (
                        filteredSubcategories.map((subcategory) => (
                            <ModernSubcategoryCard
                                key={subcategory._id}
                                subcategory={subcategory}
                                onEdit={(subcat) => {
                                    setEditingSubcategory(subcat);
                                    setShowEditModal(true);
                                }}
                                onDelete={userRole === 'admin' ? handleDeleteSubcategory : undefined}
                                onToggleStatus={handleToggleStatus}
                                userRole={userRole}
                            />
                        ))
                    )}
                </ScrollView>
            </SafeAreaView>
            
            {/* Create Modal */}
            <ModernSubcategoryModal
                visible={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSave={handleCreateSubcategory}
                categories={categories}
                loading={loading}
            />
            
            {/* Edit Modal */}
            <ModernSubcategoryModal
                visible={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    setEditingSubcategory(null);
                }}
                onSave={handleEditSubcategory}
                editingSubcategory={editingSubcategory}
                categories={categories}
                loading={loading}
            />
        </View>
    );
};

// Main Component with Theme Provider
const ModernSubcategoriesModule: React.FC<ModernSubcategoriesModuleProps> = (props) => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ModernSubcategoriesModuleContent {...props} />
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
    
    // Modern Header Styles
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
    filtersRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    filterButtons: {
        flex: 1,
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
    categoryFilter: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        overflow: 'hidden',
        minWidth: 150,
    },
    categoryPicker: {
        color: 'white',
        backgroundColor: 'transparent',
    },
    
    // Subcategories List Styles
    subcategoriesList: {
        flex: 1,
    },
    subcategoriesListContent: {
        padding: 24,
        gap: 16,
    },
    
    // Subcategory Card Styles
    subcategoryCard: {
        padding: 20,
    },
    cardHeader: {
        marginBottom: 20,
    },
    subcategoryInfo: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 16,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
    },
    subcategoryDetails: {
        flex: 1,
    },
    subcategoryTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    subcategoryName: {
        flex: 1,
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        marginRight: 12,
        fontFamily: 'Figtree',
    },
    categoryName: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        marginBottom: 8,
        fontFamily: 'Figtree',
    },
    subcategoryDescription: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        lineHeight: 20,
        fontFamily: 'Figtree',
    },
    
    // Stats Styles
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    statIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
    },
    statLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    statDivider: {
        width: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginHorizontal: 16,
    },
    
    // Progress Styles
    progressContainer: {
        marginBottom: 20,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    progressLabel: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        fontWeight: '600',
        fontFamily: 'Figtree',
    },
    progressValue: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Figtree',
    },
    progressBar: {
        height: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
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
    modalContainer: {
        width: '90%',
        maxWidth: 500,
        maxHeight: '80%',
    },
    modalCard: {
        width: '100%',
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
        maxHeight: height * 0.4,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: 'white',
        marginBottom: 16,
        marginTop: 8,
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
    helperText: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        marginTop: 4,
        fontFamily: 'Figtree',
    },
    optionalText: {
        fontSize: 14,
        fontWeight: '400',
        color: 'rgba(255, 255, 255, 0.5)',
        fontStyle: 'italic',
    },
    
    // Guidelines Styles
    guidelinesContainer: {
        backgroundColor: 'rgba(27, 98, 252, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(27, 98, 252, 0.2)',
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
    },
    guidelinesTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        marginBottom: 8,
        fontFamily: 'Figtree',
    },
    guidelinesHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    guidelinesText: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        lineHeight: 20,
        fontFamily: 'Figtree',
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
    emptySubtitle: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        textAlign: 'center',
        fontStyle: 'italic',
        fontFamily: 'Figtree',
    },
});

export default ModernSubcategoriesModule;
