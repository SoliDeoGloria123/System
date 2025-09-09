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

interface User {
    _id: string;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'admin' | 'coordinator';
    isActive: boolean;
    createdAt: string;
}

interface UsersModuleProps {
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

export default function UsersModule({ 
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
}: UsersModuleProps) {
    const [users, setUsers] = useState<User[]>([]);
    const [username, setUsername] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState<'admin' | 'coordinator'>('coordinator');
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
    };

    // Solo admin puede acceder a este módulo
    if (userRole !== 'admin') {
        return (
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <View style={styles.accessDeniedContainer}>
                    <Ionicons name="shield-outline" size={64} color="#ef4444" />
                    <Text style={[
                        styles.accessDeniedTitle,
                        {
                            color: '#ef4444',
                            fontSize: responsiveSize.fontSize.title,
                            fontFamily: fonts.bold
                        }
                    ]}>Acceso Denegado</Text>
                    <Text style={[
                        styles.accessDeniedText,
                        {
                            color: theme.textSecondary,
                            fontSize: responsiveSize.fontSize.body,
                            fontFamily: fonts.regular
                        }
                    ]}>
                        Solo los administradores pueden gestionar usuarios
                    </Text>
                    <TouchableOpacity 
                        style={[styles.accessDeniedButton, { backgroundColor: theme.primary }]} 
                        onPress={onBack}
                    >
                        <Ionicons name="arrow-back" size={20} color="#fff" />
                        <Text style={[
                            styles.accessDeniedButtonText,
                            {
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Volver al Dashboard</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    useEffect(() => {
        fetchUsers();
    }, []);

        const fetchUsers = async () => {
        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.success) {
                setUsers(data.data);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            Alert.alert('Error', 'Error al cargar usuarios');
        }
    };

    const handleSubmit = async () => {
        if (!username.trim() || !firstName.trim() || !lastName.trim() || !email.trim()) {
            Alert.alert('Error', 'Por favor completa todos los campos obligatorios');
            return;
        }

        if (!editingId && !password.trim()) {
            Alert.alert('Error', 'La contraseña es obligatoria para nuevos usuarios');
            return;
        }

        // Validar email básico
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Alert.alert('Error', 'Por favor ingresa un email válido');
            return;
        }

        setLoading(true);
        try {            const token = await storageService.getItem('token');
            const url = editingId 
                ? `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${editingId}`
                : `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`;
            
            const method = editingId ? 'PUT' : 'POST';
            
            const body: any = { 
                username: username.trim(), 
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                role: selectedRole
            };

            // Solo enviar password si se está creando un nuevo usuario o si se ingresó una nueva
            if (!editingId || password.trim()) {
                body.password = password;
            }
            
            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            const data = await response.json();
            
            if (data.success) {
                Alert.alert('Éxito', editingId ? 'Usuario actualizado' : 'Usuario creado');
                resetForm();
                fetchUsers();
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

    const handleEdit = (user: User) => {
        setUsername(user.username);
        setFirstName(user.firstName);
        setLastName(user.lastName);
        setEmail(user.email);
        setSelectedRole(user.role);
        setPassword(''); // No mostrar password actual por seguridad
        setEditingId(user._id);
    };

    const handleToggleActive = async (userId: string, currentStatus: boolean) => {        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}/toggle-status`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ isActive: !currentStatus }),
            });

            const data = await response.json();
            
            if (data.success) {
                Alert.alert('Éxito', `Usuario ${!currentStatus ? 'activado' : 'desactivado'}`);
                fetchUsers();
            } else {
                Alert.alert('Error', data.message || 'Error al cambiar estado');
            }
        } catch (error) {
            console.error('Error:', error);
            Alert.alert('Error', 'Error de conexión');
        }
    };

    const handleDelete = async (userId: string, username: string) => {
        Alert.alert(
            'Confirmar eliminación',
            `¿Estás seguro de que quieres eliminar al usuario "${username}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { 
                    text: 'Eliminar', 
                    style: 'destructive',
                    onPress: async () => {
                        try {                            const token = await storageService.getItem('token');
                            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`, {
                                method: 'DELETE',
                                headers: {
                                    'Authorization': `Bearer ${token}`,
                                    'Content-Type': 'application/json',
                                },
                            });

                            const data = await response.json();
                            
                            if (data.success) {
                                Alert.alert('Éxito', 'Usuario eliminado');
                                fetchUsers();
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

    const resetForm = () => {
        setUsername('');
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
        setSelectedRole('coordinator');
        setEditingId(null);
        setShowModal(false);
    };

    const openModal = () => {
        setShowModal(true);
    };

    const renderUser = ({ item }: { item: User }) => (
        <View style={[
            styles.userCard,
            {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                width: isPhone ? '100%' : getCardWidth(),
                padding: responsiveSize.cardPadding,
                opacity: item.isActive ? 1 : 0.7
            }
        ]}>
            <View style={styles.userHeader}>
                <View style={styles.userInfo}>
                    <Text style={[
                        styles.userName,
                        {
                            color: theme.text,
                            fontSize: responsiveSize.fontSize.subtitle,
                            fontFamily: fonts.bold
                        }
                    ]}>{item.firstName} {item.lastName}</Text>
                    <Text style={[
                        styles.userUsername,
                        {
                            color: theme.textSecondary,
                            fontSize: responsiveSize.fontSize.caption,
                            fontFamily: fonts.regular
                        }
                    ]}>@{item.username}</Text>
                </View>
                
                <View style={styles.userBadges}>
                    <View style={[
                        styles.roleBadge,
                        { backgroundColor: item.role === 'admin' ? '#ef4444' : theme.primary }
                    ]}>
                        <Text style={[
                            styles.roleBadgeText,
                            {
                                fontSize: responsiveSize.fontSize.caption,
                                fontFamily: fonts.medium
                            }
                        ]}>
                            {item.role === 'admin' ? 'Admin' : 'Coord'}
                        </Text>
                    </View>
                    <View style={[
                        styles.statusBadge,
                        { backgroundColor: item.isActive ? '#10b981' : '#ef4444' }
                    ]}>
                        <Text style={[
                            styles.statusBadgeText,
                            {
                                fontSize: responsiveSize.fontSize.caption,
                                fontFamily: fonts.medium
                            }
                        ]}>
                            {item.isActive ? 'Activo' : 'Inactivo'}
                        </Text>
                    </View>
                </View>
            </View>

            <Text style={[
                styles.userEmail,
                {
                    color: theme.textSecondary,
                    fontSize: responsiveSize.fontSize.body,
                    fontFamily: fonts.regular
                }
            ]}>{item.email}</Text>

            <Text style={[
                styles.userDate,
                {
                    color: theme.textSecondary,
                    fontSize: responsiveSize.fontSize.caption,
                    fontFamily: fonts.regular
                }
            ]}>
                Creado: {new Date(item.createdAt).toLocaleDateString()}
            </Text>

            <View style={styles.userActions}>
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
                    style={[styles.actionButton, { backgroundColor: item.isActive ? '#f59e0b' : '#10b981' }]}
                    onPress={() => handleToggleActive(item._id, item.isActive)}
                >
                    <Ionicons name={item.isActive ? 'pause' : 'play'} size={16} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#ef4444' }]}
                    onPress={() => handleDelete(item._id, item.username)}
                >
                    <Ionicons name="trash" size={16} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderModalForm = () => (
        <Modal
            visible={showModal}
            animationType="slide"
            transparent={true}
            onRequestClose={resetForm}
        >
            <View style={styles.modalOverlay}>
                <View style={[
                    styles.modalContent,
                    {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        width: getResponsiveValue(width - 40, 500, 600),
                        maxHeight: height * 0.9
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
                            {editingId ? 'Editar Usuario' : 'Nuevo Usuario'}
                        </Text>
                        <TouchableOpacity
                            style={[styles.modalCloseButton, { backgroundColor: theme.border }]}
                            onPress={resetForm}
                        >
                            <Ionicons name="close" size={20} color={theme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Modal Body */}
                    <ScrollView style={styles.modalBody}>
                        <View style={styles.inputRow}>
                            <View style={styles.inputHalf}>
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
                                    placeholder="Nombre"
                                    placeholderTextColor={theme.textSecondary}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                />
                            </View>
                            
                            <View style={styles.inputHalf}>
                                <Text style={[
                                    styles.inputLabel,
                                    {
                                        color: theme.text,
                                        fontSize: responsiveSize.fontSize.body,
                                        fontFamily: fonts.medium
                                    }
                                ]}>Apellido</Text>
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
                                    placeholder="Apellido"
                                    placeholderTextColor={theme.textSecondary}
                                    value={lastName}
                                    onChangeText={setLastName}
                                />
                            </View>
                        </View>

                        <Text style={[
                            styles.inputLabel,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Usuario</Text>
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
                            placeholder="Nombre de usuario"
                            placeholderTextColor={theme.textSecondary}
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                        />

                        <Text style={[
                            styles.inputLabel,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Email</Text>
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
                            placeholder="email@ejemplo.com"
                            placeholderTextColor={theme.textSecondary}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />

                        <Text style={[
                            styles.inputLabel,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Contraseña</Text>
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
                            placeholder={editingId ? "Nueva contraseña (opcional)" : "Contraseña"}
                            placeholderTextColor={theme.textSecondary}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />

                        <Text style={[
                            styles.inputLabel,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Rol</Text>
                        <View style={styles.roleSelector}>
                            <TouchableOpacity
                                style={[
                                    styles.roleOption,
                                    {
                                        borderColor: selectedRole === 'coordinator' ? theme.primary : theme.border,
                                        backgroundColor: selectedRole === 'coordinator' ? `${theme.primary}10` : 'transparent'
                                    }
                                ]}
                                onPress={() => setSelectedRole('coordinator')}
                            >
                                <Text style={[
                                    styles.roleOptionText,
                                    {
                                        color: selectedRole === 'coordinator' ? theme.primary : theme.text,
                                        fontSize: responsiveSize.fontSize.body,
                                        fontFamily: selectedRole === 'coordinator' ? fonts.medium : fonts.regular
                                    }
                                ]}>
                                    Coordinador
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.roleOption,
                                    {
                                        borderColor: selectedRole === 'admin' ? theme.primary : theme.border,
                                        backgroundColor: selectedRole === 'admin' ? `${theme.primary}10` : 'transparent'
                                    }
                                ]}
                                onPress={() => setSelectedRole('admin')}
                            >
                                <Text style={[
                                    styles.roleOptionText,
                                    {
                                        color: selectedRole === 'admin' ? theme.primary : theme.text,
                                        fontSize: responsiveSize.fontSize.body,
                                        fontFamily: selectedRole === 'admin' ? fonts.medium : fonts.regular
                                    }
                                ]}>
                                    Administrador
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>

                    {/* Modal Actions */}
                    <View style={[styles.modalActions, { borderTopColor: theme.border }]}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelButton]}
                            onPress={resetForm}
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
                        ]}>Usuarios</Text>
                        <Text style={[
                            styles.headerSubtitle,
                            {
                                color: theme.textSecondary,
                                fontSize: responsiveSize.fontSize.caption,
                                fontFamily: fonts.regular
                            }
                        ]}>Gestión de usuarios del sistema</Text>
                    </View>
                </View>
                
                <TouchableOpacity
                    style={[styles.headerButton, { backgroundColor: theme.primary }]}
                    onPress={openModal}
                >
                    <Ionicons name="person-add" size={20} color="#fff" />
                    {!isPhone && (
                        <Text style={[
                            styles.headerButtonText,
                            {
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.medium
                            }
                        ]}>Nuevo</Text>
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
                        ]}>Cargando usuarios...</Text>
                    </View>
                ) : users.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="people-outline" size={64} color={theme.textSecondary} />
                        <Text style={[
                            styles.emptyTitle,
                            {
                                color: theme.text,
                                fontSize: responsiveSize.fontSize.subtitle,
                                fontFamily: fonts.bold
                            }
                        ]}>No hay usuarios</Text>
                        <Text style={[
                            styles.emptySubtitle,
                            {
                                color: theme.textSecondary,
                                fontSize: responsiveSize.fontSize.body,
                                fontFamily: fonts.regular
                            }
                        ]}>Crea el primer usuario para comenzar</Text>
                        <TouchableOpacity
                            style={[styles.emptyButton, { backgroundColor: theme.primary }]}
                            onPress={openModal}
                        >
                            <Ionicons name="person-add" size={20} color="#fff" />
                            <Text style={[
                                styles.emptyButtonText,
                                {
                                    fontSize: responsiveSize.fontSize.body,
                                    fontFamily: fonts.medium
                                }
                            ]}>Crear Usuario</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={users}
                        renderItem={renderUser}
                        keyExtractor={(item) => item._id}
                        numColumns={getColumns()}
                        key={`${getColumns()}-${width}`}
                        contentContainerStyle={[
                            styles.usersGrid,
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
    accessDeniedContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
        gap: 20,
        paddingHorizontal: 20,
    },
    accessDeniedTitle: {
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 8,
    },
    accessDeniedText: {
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 16,
    },
    accessDeniedButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        gap: 8,
    },
    accessDeniedButtonText: {
        color: '#fff',
        fontWeight: '500',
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
    usersGrid: {
        gap: 16,
    },
    userCard: {
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    userHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    userInfo: {
        flex: 1,
        marginRight: 8,
    },
    userName: {
        fontWeight: '600',
        marginBottom: 2,
    },
    userUsername: {
        opacity: 0.7,
    },
    userBadges: {
        flexDirection: 'row',
        gap: 6,
    },
    roleBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },
    roleBadgeText: {
        color: '#fff',
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },
    statusBadgeText: {
        color: '#fff',
        fontWeight: '500',
    },
    userEmail: {
        marginBottom: 8,
    },
    userDate: {
        marginBottom: 12,
        opacity: 0.7,
    },
    userActions: {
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
        maxHeight: '90%',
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
        maxHeight: 500,
    },
    inputRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    inputHalf: {
        flex: 1,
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
    roleSelector: {
        gap: 8,
    },
    roleOption: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 8,
    },
    roleOptionText: {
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
