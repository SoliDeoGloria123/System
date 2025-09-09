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

interface User {
    _id: string;
    name: string;
    lastName: string;
    email: string;
    role: 'admin' | 'coordinador';
    status: 'active' | 'inactive';
    avatar?: string;
    lastLogin?: string;
    createdAt: string;
    updatedAt: string;
    department?: string;
    phone?: string;
    permissions?: string[];
}

interface ModernUsersModuleProps {
    userRole: 'admin' | 'coordinador';
    onBack: () => void;
}

// Modern Header Component
const ModernHeader: React.FC<{
    onBack: () => void;
    onAdd: () => void;
    userRole: string;
    usersCount: number;
}> = ({ onBack, onAdd, userRole, usersCount }) => {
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
                            <Text style={styles.headerTitleHighlight}>Usuarios</Text>
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            {usersCount} usuarios registrados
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
                    
                    {userRole === 'admin' && (
                        <ModernButton
                            variant="default"
                            size="sm"
                            onPress={onAdd}
                            style={styles.addButton}
                        >
                            <View style={styles.addButtonContent}>
                                <Ionicons name="person-add" size={20} color="#1b62fc" />
                                <Text style={styles.addButtonText}>Nuevo Usuario</Text>
                            </View>
                        </ModernButton>
                    )}
                </View>
            </View>
        </View>
    );
};

// Modern User Card Component
const ModernUserCard: React.FC<{
    user: User;
    onEdit: (user: User) => void;
    onDelete?: (userId: string) => void;
    onToggleStatus: (userId: string, currentStatus: string) => void;
    userRole: string;
    currentUserId: string;
}> = ({ user, onEdit, onDelete, onToggleStatus, userRole, currentUserId }) => {
    const { colors } = useTheme();

    const getRoleVariant = (role: string) => {
        switch (role) {
            case 'admin': return 'success';
            case 'coordinador': return 'default';
            default: return 'warning';
        }
    };

    const getRoleText = (role: string) => {
        switch (role) {
            case 'admin': return 'ADMINISTRADOR';
            case 'coordinador': return 'COORDINADOR';
            default: return 'USUARIO';
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'active': return 'success';
            case 'inactive': return 'error';
            default: return 'warning';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'active': return 'ACTIVO';
            case 'inactive': return 'INACTIVO';
            default: return 'DESCONOCIDO';
        }
    };

    const getLastLoginText = (lastLogin?: string) => {
        if (!lastLogin) return 'Nunca';
        
        const loginDate = new Date(lastLogin);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - loginDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return 'Hoy';
        if (diffDays === 2) return 'Ayer';
        if (diffDays < 7) return `Hace ${diffDays} días`;
        return loginDate.toLocaleDateString();
    };

    const getUserAvatar = (name: string, lastName: string) => {
        return (name.charAt(0) + lastName.charAt(0)).toUpperCase();
    };

    const isCurrentUser = user._id === currentUserId;

    return (
        <ModernCard variant="glass" style={styles.userCard}>
            {/* User Header */}
            <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                    <View style={styles.avatarContainer}>
                        {user.avatar ? (
                            <View style={styles.avatar}>
                                {/* In a real app, you'd use an Image component here */}
                                <Text style={styles.avatarText}>
                                    {getUserAvatar(user.name, user.lastName)}
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {getUserAvatar(user.name, user.lastName)}
                                </Text>
                            </View>
                        )}
                        <View style={[styles.statusDot, { 
                            backgroundColor: user.status === 'active' ? '#10b981' : '#ef4444' 
                        }]} />
                    </View>
                    
                    <View style={styles.userDetails}>
                        <View style={styles.userTitleRow}>
                            <Text style={styles.userName}>
                                {user.name} {user.lastName}
                            </Text>
                            <View style={styles.badgesContainer}>
                                <ModernBadge variant={getRoleVariant(user.role)} size="sm">
                                    {getRoleText(user.role)}
                                </ModernBadge>
                                <ModernBadge variant={getStatusVariant(user.status)} size="sm">
                                    {getStatusText(user.status)}
                                </ModernBadge>
                            </View>
                        </View>
                        <Text style={styles.userEmail}>{user.email}</Text>
                        {user.department && (
                            <Text style={styles.userDepartment}>
                                📂 {user.department}
                            </Text>
                        )}
                    </View>
                </View>
            </View>
            
            {/* User Details Grid */}
            <View style={styles.userDetailsGrid}>
                <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                        <Ionicons name="calendar" size={14} color="#1b62fc" />
                        <Text style={styles.detailLabel}>
                            Registro: {new Date(user.createdAt).toLocaleDateString()}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="time" size={14} color="#6366f1" />
                        <Text style={styles.detailLabel}>
                            Último acceso: {getLastLoginText(user.lastLogin)}
                        </Text>
                    </View>
                </View>
                
                {user.phone && (
                    <View style={styles.detailRow}>
                        <View style={styles.detailItem}>
                            <Ionicons name="call" size={14} color="#10b981" />
                            <Text style={styles.detailLabel}>
                                Teléfono: {user.phone}
                            </Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Ionicons name="shield-checkmark" size={14} color="#f59e0b" />
                            <Text style={styles.detailLabel}>
                                Permisos: {user.permissions?.length || 0} asignados
                            </Text>
                        </View>
                    </View>
                )}
            </View>
            
            {/* Current User Indicator */}
            {isCurrentUser && (
                <View style={styles.currentUserBanner}>
                    <Ionicons name="person" size={16} color="#1b62fc" />
                    <Text style={styles.currentUserText}>Tu cuenta</Text>
                </View>
            )}
            
            {/* Action Buttons */}
            <View style={styles.cardActions}>
                <ModernButton
                    variant="outline"
                    size="sm"
                    onPress={() => onEdit(user)}
                    style={styles.actionButton}
                >
                    <Ionicons name="pencil" size={16} color="white" />
                </ModernButton>
                
                {!isCurrentUser && (
                    <>
                        <ModernButton
                            variant="outline"
                            size="sm"
                            onPress={() => onToggleStatus(user._id, user.status)}
                            style={styles.toggleButton}
                        >
                            <Ionicons 
                                name={user.status === 'active' ? "pause" : "play"} 
                                size={16} 
                                color={user.status === 'active' ? "#f59e0b" : "#10b981"} 
                            />
                        </ModernButton>
                        
                        {userRole === 'admin' && onDelete && (
                            <ModernButton
                                variant="outline"
                                size="sm"
                                onPress={() => onDelete(user._id)}
                                style={styles.deleteButton}
                            >
                                <Ionicons name="trash" size={16} color="#ef4444" />
                            </ModernButton>
                        )}
                    </>
                )}
            </View>
        </ModernCard>
    );
};

// Modern User Modal (Create/Edit)
const ModernUserModal: React.FC<{
    visible: boolean;
    onClose: () => void;
    onSave: (userData: any) => void;
    editingUser?: User | null;
    loading: boolean;
    userRole: string;
}> = ({ visible, onClose, onSave, editingUser, loading, userRole }) => {
    const { colors } = useTheme();
    const [formData, setFormData] = useState({
        name: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'coordinador',
        department: '',
        phone: '',
    });
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (editingUser) {
            setFormData({
                name: editingUser.name,
                lastName: editingUser.lastName,
                email: editingUser.email,
                password: '',
                confirmPassword: '',
                role: editingUser.role,
                department: editingUser.department || '',
                phone: editingUser.phone || '',
            });
        } else {
            setFormData({
                name: '',
                lastName: '',
                email: '',
                password: '',
                confirmPassword: '',
                role: 'coordinador',
                department: '',
                phone: '',
            });
        }
    }, [editingUser, visible]);

    const handleSave = () => {
        if (!formData.name.trim() || !formData.lastName.trim()) {
            Alert.alert('Error', 'El nombre y apellido son requeridos');
            return;
        }
        if (!formData.email.trim()) {
            Alert.alert('Error', 'El email es requerido');
            return;
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            Alert.alert('Error', 'El formato del email no es válido');
            return;
        }
        
        // For new users, password is required
        if (!editingUser && !formData.password) {
            Alert.alert('Error', 'La contraseña es requerida para usuarios nuevos');
            return;
        }
        
        // If password is provided, validate confirmation
        if (formData.password && formData.password !== formData.confirmPassword) {
            Alert.alert('Error', 'Las contraseñas no coinciden');
            return;
        }
        
        // Password strength validation
        if (formData.password && formData.password.length < 6) {
            Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
            return;
        }

        const processedData = {
            name: formData.name.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            role: formData.role,
            department: formData.department.trim() || null,
            phone: formData.phone.trim() || null,
            ...(formData.password && { password: formData.password }),
        };

        onSave(processedData);
    };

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
                                {editingUser ? 'Editar' : 'Nuevo'}{' '}
                                <Text style={styles.modalTitleHighlight}>Usuario</Text>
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
                            {/* Personal Information */}
                            <Text style={styles.sectionTitle}>
                                Información <Text style={styles.sectionTitleHighlight}>Personal</Text>
                            </Text>
                            
                            <View style={styles.formRow}>
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        <Text style={styles.formLabelHighlight}>Nombre</Text>
                                    </Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="Ej: Juan"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.name}
                                        onChangeText={(text) => setFormData({ ...formData, name: text })}
                                    />
                                </View>
                                
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        <Text style={styles.formLabelHighlight}>Apellido</Text>
                                    </Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="Ej: Pérez"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.lastName}
                                        onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                                    />
                                </View>
                            </View>
                            
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>
                                    Correo <Text style={styles.formLabelHighlight}>Electrónico</Text>
                                </Text>
                                <TextInput
                                    style={styles.modernInput}
                                    placeholder="ejemplo@empresa.com"
                                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                    value={formData.email}
                                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                            
                            {/* Contact Information */}
                            <Text style={styles.sectionTitle}>
                                Información de <Text style={styles.sectionTitleHighlight}>Contacto</Text>
                            </Text>
                            
                            <View style={styles.formRow}>
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        <Text style={styles.formLabelHighlight}>Departamento</Text>
                                    </Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="Ej: Ventas, IT, RRHH"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.department}
                                        onChangeText={(text) => setFormData({ ...formData, department: text })}
                                    />
                                </View>
                                
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        <Text style={styles.formLabelHighlight}>Teléfono</Text>
                                    </Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="Ej: +1234567890"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.phone}
                                        onChangeText={(text) => setFormData({ ...formData, phone: text })}
                                        keyboardType="phone-pad"
                                    />
                                </View>
                            </View>
                            
                            {/* Role and Permissions */}
                            <Text style={styles.sectionTitle}>
                                <Text style={styles.sectionTitleHighlight}>Rol y Permisos</Text>
                            </Text>
                            
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>
                                    <Text style={styles.formLabelHighlight}>Rol del Usuario</Text>
                                </Text>
                                <View style={styles.pickerContainer}>
                                    <Picker
                                        selectedValue={formData.role}
                                        onValueChange={(value: string) => setFormData({ ...formData, role: value })}
                                        style={styles.modernPicker}
                                        enabled={userRole === 'admin'}
                                    >
                                        <Picker.Item label="Coordinador" value="coordinador" />
                                        {userRole === 'admin' && (
                                            <Picker.Item label="Administrador" value="admin" />
                                        )}
                                    </Picker>
                                </View>
                                {userRole !== 'admin' && (
                                    <Text style={styles.helperText}>
                                        Solo los administradores pueden asignar roles
                                    </Text>
                                )}
                            </View>
                            
                            {/* Password Section */}
                            <Text style={styles.sectionTitle}>
                                <Text style={styles.sectionTitleHighlight}>Seguridad</Text>
                            </Text>
                            
                            <View style={styles.formRow}>
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        {editingUser ? 'Nueva ' : ''}
                                        <Text style={styles.formLabelHighlight}>Contraseña</Text>
                                        {editingUser && <Text style={styles.optionalText}> (opcional)</Text>}
                                    </Text>
                                    <View style={styles.passwordContainer}>
                                        <TextInput
                                            style={styles.passwordInput}
                                            placeholder={editingUser ? "Dejar vacío para mantener actual" : "Mínimo 6 caracteres"}
                                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                            value={formData.password}
                                            onChangeText={(text) => setFormData({ ...formData, password: text })}
                                            secureTextEntry={!showPassword}
                                        />
                                        <TouchableOpacity
                                            style={styles.passwordToggle}
                                            onPress={() => setShowPassword(!showPassword)}
                                        >
                                            <Ionicons 
                                                name={showPassword ? "eye-off" : "eye"} 
                                                size={20} 
                                                color="rgba(255, 255, 255, 0.6)" 
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                
                                <View style={styles.formColumn}>
                                    <Text style={styles.formLabel}>
                                        <Text style={styles.formLabelHighlight}>Confirmar Contraseña</Text>
                                    </Text>
                                    <TextInput
                                        style={styles.modernInput}
                                        placeholder="Repetir contraseña"
                                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                        value={formData.confirmPassword}
                                        onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                                        secureTextEntry={!showPassword}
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
                                    {editingUser ? 'Actualizar' : 'Crear'} Usuario
                                </Text>
                            </ModernButton>
                        </View>
                    </ModernCard>
                </ScrollView>
            </View>
        </Modal>
    );
};

// Main Modern Users Module
const ModernUsersModuleContent: React.FC<ModernUsersModuleProps> = ({
    userRole,
    onBack
}) => {
    const { colors } = useTheme();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'admin' | 'coordinador' | 'active' | 'inactive'>('all');
    const [currentUserId, setCurrentUserId] = useState<string>('');

    useEffect(() => {
        fetchUsers();
        getCurrentUserId();
    }, []);

    const getCurrentUserId = async () => {
        try {
            const userId = await storageService.getItem('userId');
            if (userId) setCurrentUserId(userId);
        } catch (error) {
            console.error('Error getting current user ID:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setUsers(data.data || data);
            } else {
                Alert.alert('Error', 'No se pudieron cargar los usuarios');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (userData: any) => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            if (response.ok) {
                Alert.alert('Éxito', 'Usuario creado correctamente');
                setShowCreateModal(false);
                fetchUsers();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo crear el usuario');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error creating user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditUser = async (userData: any) => {
        if (!editingUser) return;
        
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(
                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${editingUser._id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(userData),
                }
            );

            if (response.ok) {
                Alert.alert('Éxito', 'Usuario actualizado correctamente');
                setShowEditModal(false);
                setEditingUser(null);
                fetchUsers();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo actualizar el usuario');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error updating user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (userRole !== 'admin') {
            Alert.alert('Sin Permisos', 'Solo los administradores pueden eliminar usuarios');
            return;
        }

        if (userId === currentUserId) {
            Alert.alert('Error', 'No puedes eliminar tu propia cuenta');
            return;
        }

        Alert.alert(
            'Confirmar Eliminación',
            '¿Estás seguro que deseas eliminar este usuario? Esta acción no se puede deshacer.',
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
                                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`,
                                {
                                    method: 'DELETE',
                                    headers: {
                                        'Authorization': `Bearer ${token}`,
                                    },
                                }
                            );

                            if (response.ok) {
                                Alert.alert('Éxito', 'Usuario eliminado correctamente');
                                fetchUsers();
                            } else {
                                const errorData = await response.json();
                                Alert.alert('Error', errorData.message || 'No se pudo eliminar el usuario');
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Error de conexión');
                            console.error('Error deleting user:', error);
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const handleToggleStatus = async (userId: string, currentStatus: string) => {
        if (userId === currentUserId) {
            Alert.alert('Error', 'No puedes cambiar el estado de tu propia cuenta');
            return;
        }

        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const response = await fetch(
                `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`,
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
                Alert.alert('Éxito', `Usuario ${newStatus === 'active' ? 'activado' : 'desactivado'} correctamente`);
                fetchUsers();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'No se pudo cambiar el estado');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error toggling user status:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter users based on search and active filter
    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (user.department && user.department.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesFilter = (() => {
            switch (activeFilter) {
                case 'all': return true;
                case 'admin': return user.role === 'admin';
                case 'coordinador': return user.role === 'coordinador';
                case 'active': return user.status === 'active';
                case 'inactive': return user.status === 'inactive';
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
                    usersCount={users.length}
                />
                
                {/* Search and Filters */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color="rgba(255, 255, 255, 0.6)" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar usuarios..."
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
                            style={[styles.filterButton, activeFilter === 'admin' && styles.filterButtonActive]}
                            onPress={() => setActiveFilter('admin')}
                        >
                            <Text style={[styles.filterText, activeFilter === 'admin' && styles.filterTextActive]}>
                                Administradores
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.filterButton, activeFilter === 'coordinador' && styles.filterButtonActive]}
                            onPress={() => setActiveFilter('coordinador')}
                        >
                            <Text style={[styles.filterText, activeFilter === 'coordinador' && styles.filterTextActive]}>
                                Coordinadores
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
                    </ScrollView>
                </View>
                
                {/* Users List */}
                <ScrollView 
                    style={styles.usersList}
                    contentContainerStyle={styles.usersListContent}
                    showsVerticalScrollIndicator={false}
                >
                    {loading ? (
                        <ModernCard variant="glass" style={styles.loadingCard}>
                            <Text style={styles.loadingText}>Cargando usuarios...</Text>
                        </ModernCard>
                    ) : filteredUsers.length === 0 ? (
                        <ModernCard variant="glass" style={styles.emptyCard}>
                            <Ionicons name="people" size={48} color="rgba(255, 255, 255, 0.3)" />
                            <Text style={styles.emptyTitle}>
                                No hay <Text style={styles.emptyHighlight}>Usuarios</Text>
                            </Text>
                            <Text style={styles.emptyDescription}>
                                {searchQuery || activeFilter !== 'all' ? 
                                    'No se encontraron usuarios con los filtros aplicados' :
                                    'Crea el primer usuario para comenzar a gestionar el equipo'
                                }
                            </Text>
                        </ModernCard>
                    ) : (
                        filteredUsers.map((user) => (
                            <ModernUserCard
                                key={user._id}
                                user={user}
                                onEdit={(usr) => {
                                    setEditingUser(usr);
                                    setShowEditModal(true);
                                }}
                                onDelete={userRole === 'admin' ? handleDeleteUser : undefined}
                                onToggleStatus={handleToggleStatus}
                                userRole={userRole}
                                currentUserId={currentUserId}
                            />
                        ))
                    )}
                </ScrollView>
            </SafeAreaView>
            
            {/* Create Modal */}
            <ModernUserModal
                visible={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSave={handleCreateUser}
                loading={loading}
                userRole={userRole}
            />
            
            {/* Edit Modal */}
            <ModernUserModal
                visible={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    setEditingUser(null);
                }}
                onSave={handleEditUser}
                editingUser={editingUser}
                loading={loading}
                userRole={userRole}
            />
        </View>
    );
};

// Main Component with Theme Provider
const ModernUsersModule: React.FC<ModernUsersModuleProps> = (props) => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ModernUsersModuleContent {...props} />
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
    
    // Users List Styles
    usersList: {
        flex: 1,
    },
    usersListContent: {
        padding: 24,
        gap: 16,
    },
    
    // User Card Styles
    userCard: {
        padding: 20,
    },
    cardHeader: {
        marginBottom: 16,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 16,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(27, 98, 252, 0.3)',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1b62fc',
        fontFamily: 'Figtree',
    },
    statusDot: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#111827',
    },
    userDetails: {
        flex: 1,
    },
    userTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    userName: {
        flex: 1,
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        marginRight: 12,
        fontFamily: 'Figtree',
    },
    badgesContainer: {
        flexDirection: 'row',
        gap: 6,
    },
    userEmail: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    userDepartment: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Figtree',
    },
    
    userDetailsGrid: {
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
    
    currentUserBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(27, 98, 252, 0.15)',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginBottom: 16,
    },
    currentUserText: {
        fontSize: 12,
        color: '#1b62fc',
        fontWeight: '600',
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
    formRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    formColumn: {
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
    helperText: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        marginTop: 4,
        fontFamily: 'Figtree',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: 'white',
        fontFamily: 'Figtree',
    },
    passwordToggle: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    optionalText: {
        fontSize: 14,
        fontWeight: '400',
        color: 'rgba(255, 255, 255, 0.5)',
        fontStyle: 'italic',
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

export default ModernUsersModule;
