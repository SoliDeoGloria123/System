import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    TextInput,
    Alert,
    Switch,
    Dimensions,
    StatusBar,
} from 'react-native';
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

interface UserProfile {
    _id: string;
    name: string;
    lastName: string;
    email: string;
    role: 'admin' | 'coordinador';
    department?: string;
    phone?: string;
    avatar?: string;
    lastLogin?: string;
    createdAt: string;
}

interface AppSettings {
    notifications: {
        lowStock: boolean;
        newProducts: boolean;
        userActivity: boolean;
        systemUpdates: boolean;
    };
    display: {
        darkMode: boolean;
        language: 'es' | 'en';
        currency: 'COP' | 'USD';
    };
    inventory: {
        autoReorder: boolean;
        stockAlertThreshold: number;
        defaultCategory: string;
    };
    security: {
        sessionTimeout: number;
        requirePasswordChange: boolean;
        twoFactorAuth: boolean;
    };
}

interface ModernSettingsModuleProps {
    userRole: 'admin' | 'coordinador';
    onBack: () => void;
}

// Modern Header Component
const ModernHeader: React.FC<{
    onBack: () => void;
    userRole: string;
}> = ({ onBack, userRole }) => {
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
                            Panel de{' '}
                            <Text style={styles.headerTitleHighlight}>Configuración</Text>
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            Personaliza tu experiencia del sistema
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
                    
                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={() => Alert.alert('Guardado', 'Configuración guardada correctamente')}
                    >
                        <Ionicons name="save" size={20} color="#1b62fc" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

// Modern Profile Card Component
const ModernProfileCard: React.FC<{
    profile: UserProfile;
    onEditProfile: () => void;
}> = ({ profile, onEditProfile }) => {
    const getUserAvatar = (name: string, lastName: string) => {
        return (name.charAt(0) + lastName.charAt(0)).toUpperCase();
    };

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'admin': return '#10b981';
            case 'coordinador': return '#1b62fc';
            default: return 'rgba(255, 255, 255, 0.6)';
        }
    };

    const getRoleText = (role: string) => {
        switch (role) {
            case 'admin': return 'ADMINISTRADOR';
            case 'coordinador': return 'COORDINADOR';
            default: return 'USUARIO';
        }
    };

    return (
        <ModernCard variant="glass" style={styles.profileCard}>
            <View style={styles.profileHeader}>
                <View style={styles.profileInfo}>
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {getUserAvatar(profile.name, profile.lastName)}
                            </Text>
                        </View>
                        <View style={[styles.statusDot, { backgroundColor: '#10b981' }]} />
                    </View>
                    
                    <View style={styles.profileDetails}>
                        <Text style={styles.profileName}>
                            {profile.name} {profile.lastName}
                        </Text>
                        <Text style={styles.profileEmail}>{profile.email}</Text>
                        <View style={styles.profileMeta}>
                            <ModernBadge 
                                variant="success" 
                                size="sm"
                            >
                                <Text style={{ color: getRoleColor(profile.role) }}>
                                    {getRoleText(profile.role)}
                                </Text>
                            </ModernBadge>
                            {profile.department && (
                                <Text style={styles.profileDepartment}>
                                    📂 {profile.department}
                                </Text>
                            )}
                        </View>
                    </View>
                </View>
                
                <ModernButton
                    variant="outline"
                    size="sm"
                    onPress={onEditProfile}
                    style={styles.editProfileButton}
                >
                    <Ionicons name="pencil" size={16} color="white" />
                </ModernButton>
            </View>
            
            <View style={styles.profileStats}>
                <View style={styles.profileStat}>
                    <Text style={styles.profileStatValue}>
                        {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
                    </Text>
                    <Text style={styles.profileStatLabel}>Miembro desde</Text>
                </View>
                <View style={styles.profileStatDivider} />
                <View style={styles.profileStat}>
                    <Text style={styles.profileStatValue}>
                        {profile.lastLogin ? 'Hace 2h' : 'Nunca'}
                    </Text>
                    <Text style={styles.profileStatLabel}>Último acceso</Text>
                </View>
            </View>
        </ModernCard>
    );
};

// Modern Settings Section Component
const ModernSettingsSection: React.FC<{
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    icon: string;
    gradient: { from: string; to: string };
}> = ({ title, subtitle, children, icon, gradient }) => {
    return (
        <ModernCard variant="glass" style={styles.settingsSection}>
            <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { 
                    backgroundColor: `${gradient.from}20`,
                    borderColor: `${gradient.from}40`
                }]}>
                    <Ionicons name={icon as any} size={24} color={gradient.from} />
                </View>
                <View style={styles.sectionTitleContainer}>
                    <Text style={styles.sectionTitle}>{title}</Text>
                    {subtitle && (
                        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
                    )}
                </View>
            </View>
            <View style={styles.sectionContent}>
                {children}
            </View>
        </ModernCard>
    );
};

// Modern Setting Item Component
const ModernSettingItem: React.FC<{
    title: string;
    description?: string;
    value?: string | boolean | number;
    type: 'switch' | 'text' | 'select' | 'button';
    onPress?: () => void;
    onValueChange?: (value: any) => void;
    options?: { label: string; value: any }[];
    disabled?: boolean;
}> = ({ title, description, value, type, onPress, onValueChange, options, disabled }) => {
    const renderControl = () => {
        switch (type) {
            case 'switch':
                return (
                    <Switch
                        value={value as boolean}
                        onValueChange={onValueChange}
                        trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: '#1b62fc' }}
                        thumbColor="white"
                        disabled={disabled}
                    />
                );
            case 'text':
                return (
                    <Text style={styles.settingValue}>
                        {value as string}
                    </Text>
                );
            case 'select':
                return (
                    <TouchableOpacity 
                        style={styles.settingSelect}
                        onPress={onPress}
                        disabled={disabled}
                    >
                        <Text style={styles.settingSelectText}>
                            {options?.find(opt => opt.value === value)?.label || 'Seleccionar'}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color="rgba(255, 255, 255, 0.6)" />
                    </TouchableOpacity>
                );
            case 'button':
                return (
                    <ModernButton
                        variant="outline"
                        size="sm"
                        onPress={onPress}
                        disabled={disabled}
                        style={styles.settingButton}
                    >
                        <Text style={styles.settingButtonText}>Cambiar</Text>
                    </ModernButton>
                );
            default:
                return null;
        }
    };

    return (
        <View style={[styles.settingItem, disabled && styles.settingItemDisabled]}>
            <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>{title}</Text>
                {description && (
                    <Text style={styles.settingDescription}>{description}</Text>
                )}
            </View>
            <View style={styles.settingControl}>
                {renderControl()}
            </View>
        </View>
    );
};

// Main Modern Settings Module
const ModernSettingsModuleContent: React.FC<ModernSettingsModuleProps> = ({
    userRole,
    onBack
}) => {
    const { colors, isDark } = useTheme();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [settings, setSettings] = useState<AppSettings>({
        notifications: {
            lowStock: true,
            newProducts: true,
            userActivity: false,
            systemUpdates: true,
        },
        display: {
            darkMode: isDark,
            language: 'es',
            currency: 'COP',
        },
        inventory: {
            autoReorder: false,
            stockAlertThreshold: 10,
            defaultCategory: '',
        },
        security: {
            sessionTimeout: 30,
            requirePasswordChange: false,
            twoFactorAuth: false,
        },
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            const userId = await storageService.getItem('userId');
            
            if (!userId) {
                Alert.alert('Error', 'No se pudo obtener la información del usuario');
                return;
            }

            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const userData = await response.json();
                setProfile(userData.data || userData);
            } else {
                Alert.alert('Error', 'No se pudo cargar el perfil del usuario');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
            console.error('Error fetching user profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSettingChange = (section: keyof AppSettings, key: string, value: any) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value,
            },
        }));
    };

    const handleEditProfile = () => {
        Alert.alert('Editar Perfil', 'Función disponible próximamente', [
            { text: 'OK', style: 'default' }
        ]);
    };

    const handleChangePassword = () => {
        Alert.alert('Cambiar Contraseña', 'Se enviará un enlace a tu correo electrónico', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Enviar', style: 'default' }
        ]);
    };

    const handleExportData = () => {
        Alert.alert('Exportar Datos', '¿Deseas exportar todos tus datos del sistema?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Exportar', style: 'default' }
        ]);
    };

    const handleLogout = () => {
        Alert.alert('Cerrar Sesión', '¿Estás seguro que deseas cerrar sesión?', [
            { text: 'Cancelar', style: 'cancel' },
            { 
                text: 'Cerrar Sesión', 
                style: 'destructive',
                onPress: async () => {
                    await storageService.removeItem('token');
                    await storageService.removeItem('userId');
                    // Navigate to login screen
                    Alert.alert('Sesión Cerrada', 'Has cerrado sesión correctamente');
                }
            }
        ]);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            
            {/* Shader Background */}
            <ShaderBackground />
            
            <SafeAreaView style={styles.safeArea}>
                {/* Modern Header */}
                <ModernHeader
                    onBack={onBack}
                    userRole={userRole}
                />
                
                {/* Settings Content */}
                <ScrollView 
                    style={styles.settingsContent}
                    contentContainerStyle={styles.settingsContentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    {loading ? (
                        <ModernCard variant="glass" style={styles.loadingCard}>
                            <Text style={styles.loadingText}>Cargando configuración...</Text>
                        </ModernCard>
                    ) : (
                        <>
                            {/* Profile Section */}
                            {profile && (
                                <ModernProfileCard
                                    profile={profile}
                                    onEditProfile={handleEditProfile}
                                />
                            )}
                            
                            {/* Notifications Settings */}
                            <ModernSettingsSection
                                title="Notificaciones"
                                subtitle="Controla qué notificaciones recibir"
                                icon="notifications"
                                gradient={{ from: '#1b62fc', to: '#6366f1' }}
                            >
                                <ModernSettingItem
                                    title="Stock bajo"
                                    description="Avisos cuando los productos tengan poco inventario"
                                    type="switch"
                                    value={settings.notifications.lowStock}
                                    onValueChange={(value) => handleSettingChange('notifications', 'lowStock', value)}
                                />
                                <ModernSettingItem
                                    title="Nuevos productos"
                                    description="Notificaciones sobre productos agregados"
                                    type="switch"
                                    value={settings.notifications.newProducts}
                                    onValueChange={(value) => handleSettingChange('notifications', 'newProducts', value)}
                                />
                                <ModernSettingItem
                                    title="Actividad de usuarios"
                                    description="Cambios realizados por otros miembros"
                                    type="switch"
                                    value={settings.notifications.userActivity}
                                    onValueChange={(value) => handleSettingChange('notifications', 'userActivity', value)}
                                    disabled={userRole !== 'admin'}
                                />
                                <ModernSettingItem
                                    title="Actualizaciones del sistema"
                                    description="Novedades y mejoras de la plataforma"
                                    type="switch"
                                    value={settings.notifications.systemUpdates}
                                    onValueChange={(value) => handleSettingChange('notifications', 'systemUpdates', value)}
                                />
                            </ModernSettingsSection>
                            
                            {/* Display Settings */}
                            <ModernSettingsSection
                                title="Pantalla"
                                subtitle="Personaliza la apariencia"
                                icon="color-palette"
                                gradient={{ from: '#10b981', to: '#059669' }}
                            >
                                <ModernSettingItem
                                    title="Idioma"
                                    description="Selecciona tu idioma preferido"
                                    type="select"
                                    value={settings.display.language}
                                    options={[
                                        { label: 'Español', value: 'es' },
                                        { label: 'English', value: 'en' },
                                    ]}
                                    onPress={() => Alert.alert('Idioma', 'Próximamente disponible')}
                                />
                                <ModernSettingItem
                                    title="Moneda"
                                    description="Unidad monetaria para precios"
                                    type="select"
                                    value={settings.display.currency}
                                    options={[
                                        { label: 'Peso Colombiano (COP)', value: 'COP' },
                                        { label: 'Dólar Americano (USD)', value: 'USD' },
                                    ]}
                                    onPress={() => Alert.alert('Moneda', 'Próximamente disponible')}
                                />
                            </ModernSettingsSection>
                            
                            {/* Inventory Settings */}
                            <ModernSettingsSection
                                title="Inventario"
                                subtitle="Configuración del sistema de stock"
                                icon="cube"
                                gradient={{ from: '#f59e0b', to: '#d97706' }}
                            >
                                <ModernSettingItem
                                    title="Reorden automático"
                                    description="Crear alertas cuando el stock esté bajo"
                                    type="switch"
                                    value={settings.inventory.autoReorder}
                                    onValueChange={(value) => handleSettingChange('inventory', 'autoReorder', value)}
                                />
                                <ModernSettingItem
                                    title="Umbral de alerta"
                                    description={`Avisar cuando queden ${settings.inventory.stockAlertThreshold} unidades`}
                                    type="text"
                                    value={`${settings.inventory.stockAlertThreshold} unidades`}
                                />
                            </ModernSettingsSection>
                            
                            {/* Security Settings */}
                            <ModernSettingsSection
                                title="Seguridad"
                                subtitle="Protege tu cuenta y datos"
                                icon="shield-checkmark"
                                gradient={{ from: '#ef4444', to: '#dc2626' }}
                            >
                                <ModernSettingItem
                                    title="Cambiar contraseña"
                                    description="Actualiza tu contraseña de acceso"
                                    type="button"
                                    onPress={handleChangePassword}
                                />
                                <ModernSettingItem
                                    title="Autenticación de dos factores"
                                    description="Añade una capa extra de seguridad"
                                    type="switch"
                                    value={settings.security.twoFactorAuth}
                                    onValueChange={(value) => handleSettingChange('security', 'twoFactorAuth', value)}
                                />
                                <ModernSettingItem
                                    title="Tiempo de sesión"
                                    description={`Cerrar sesión automáticamente después de ${settings.security.sessionTimeout} minutos`}
                                    type="text"
                                    value={`${settings.security.sessionTimeout} minutos`}
                                />
                            </ModernSettingsSection>
                            
                            {/* Data & Privacy */}
                            <ModernSettingsSection
                                title="Datos y Privacidad"
                                subtitle="Controla tu información personal"
                                icon="lock-closed"
                                gradient={{ from: '#8b5cf6', to: '#7c3aed' }}
                            >
                                <ModernSettingItem
                                    title="Exportar datos"
                                    description="Descargar todos tus datos del sistema"
                                    type="button"
                                    onPress={handleExportData}
                                />
                                <ModernSettingItem
                                    title="Política de privacidad"
                                    description="Lee nuestra política de privacidad"
                                    type="button"
                                    onPress={() => Alert.alert('Política', 'Próximamente disponible')}
                                />
                            </ModernSettingsSection>
                            
                            {/* Account Actions */}
                            <ModernCard variant="glass" style={styles.accountActions}>
                                <View style={styles.accountActionsHeader}>
                                    <Text style={styles.accountActionsTitle}>
                                        Acciones de <Text style={styles.accountActionsTitleHighlight}>Cuenta</Text>
                                    </Text>
                                </View>
                                
                                <View style={styles.accountActionsList}>
                                    <ModernButton
                                        variant="outline"
                                        size="lg"
                                        onPress={handleLogout}
                                        style={styles.logoutButton}
                                    >
                                        <View style={styles.logoutButtonContent}>
                                            <Ionicons name="log-out" size={20} color="#ef4444" />
                                            <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
                                        </View>
                                    </ModernButton>
                                    
                                    <Text style={styles.versionInfo}>
                                        Sistema de Inventario v1.0.0
                                    </Text>
                                </View>
                            </ModernCard>
                        </>
                    )}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

// Main Component with Theme Provider
const ModernSettingsModule: React.FC<ModernSettingsModuleProps> = (props) => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ModernSettingsModuleContent {...props} />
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
    saveButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(27, 98, 252, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    // Settings Content
    settingsContent: {
        flex: 1,
    },
    settingsContentContainer: {
        padding: 24,
        gap: 20,
    },
    
    // Profile Card
    profileCard: {
        padding: 20,
    },
    profileHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    profileInfo: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 16,
        flex: 1,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'rgba(27, 98, 252, 0.3)',
    },
    avatarText: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1b62fc',
        fontFamily: 'Figtree',
    },
    statusDot: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 3,
        borderColor: '#111827',
    },
    profileDetails: {
        flex: 1,
    },
    profileName: {
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    profileEmail: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        marginBottom: 8,
        fontFamily: 'Figtree',
    },
    profileMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
    },
    profileDepartment: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Figtree',
    },
    editProfileButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    profileStats: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        padding: 16,
    },
    profileStat: {
        flex: 1,
        alignItems: 'center',
    },
    profileStatValue: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    profileStatLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    profileStatDivider: {
        width: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginHorizontal: 16,
    },
    
    // Settings Section
    settingsSection: {
        padding: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 16,
    },
    sectionIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
    },
    sectionTitleContainer: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: 'white',
        marginBottom: 2,
        fontFamily: 'Figtree',
    },
    sectionSubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    sectionContent: {
        gap: 16,
    },
    
    // Setting Item
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    settingItemDisabled: {
        opacity: 0.5,
    },
    settingInfo: {
        flex: 1,
        marginRight: 16,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        marginBottom: 2,
        fontFamily: 'Figtree',
    },
    settingDescription: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    settingControl: {
        alignItems: 'flex-end',
    },
    settingValue: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Figtree',
    },
    settingSelect: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    settingSelectText: {
        fontSize: 14,
        color: 'white',
        fontFamily: 'Figtree',
    },
    settingButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    settingButtonText: {
        fontSize: 14,
        color: 'white',
        fontFamily: 'Figtree',
    },
    
    // Account Actions
    accountActions: {
        padding: 20,
        marginTop: 8,
    },
    accountActionsHeader: {
        marginBottom: 20,
    },
    accountActionsTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
    },
    accountActionsTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    accountActionsList: {
        gap: 16,
        alignItems: 'center',
    },
    logoutButton: {
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.3)',
        width: '100%',
    },
    logoutButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    logoutButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ef4444',
        fontFamily: 'Figtree',
    },
    versionInfo: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.4)',
        textAlign: 'center',
        fontFamily: 'Figtree',
    },
    
    // Loading State
    loadingCard: {
        padding: 40,
        alignItems: 'center',
    },
    loadingText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 16,
        fontFamily: 'Figtree',
    },
});

export default ModernSettingsModule;
