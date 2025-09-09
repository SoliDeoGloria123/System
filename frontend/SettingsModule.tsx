import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, Switch } from 'react-native';
import { API_CONFIG } from './config/api';
import storageService from './SRC/services/storage-simple';

interface SettingsData {
    general: {
        appName: string;
        companyName: string;
        currency: string;
        language: string;
        timezone: string;
    };
    notifications: {
        emailNotifications: boolean;
        pushNotifications: boolean;
        lowStockAlerts: boolean;
        lowStockThreshold: number;
    };
    security: {
        sessionTimeout: number;
        passwordExpiry: number;
        requireStrongPassword: boolean;
        twoFactorAuth: boolean;
    };
    inventory: {
        defaultCategory: string;
        autoGenerateCode: boolean;
        trackSerialNumbers: boolean;
        allowNegativeStock: boolean;
    };
}

interface SettingsModuleProps {
    userRole: string;
    onBack: () => void;
}

export default function SettingsModule({ userRole, onBack }: SettingsModuleProps) {
    const [settings, setSettings] = useState<SettingsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [activeSection, setActiveSection] = useState<'general' | 'notifications' | 'security' | 'inventory'>('general');

    // Solo admin puede acceder a configuraciones de seguridad
    const canEditSecurity = userRole === 'admin';

    useEffect(() => {
        fetchSettings();
    }, []);

        const fetchSettings = async () => {
        setLoading(true);
        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}/api/settings`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.success) {
                setSettings(data.data);
            } else {
                // Si no hay configuraciones, crear valores por defecto
                setSettings({
                    general: {
                        appName: 'Sistema de Gestión',
                        companyName: 'Mi Empresa',
                        currency: 'COP',
                        language: 'es',
                        timezone: 'America/Bogota'
                    },
                    notifications: {
                        emailNotifications: true,
                        pushNotifications: true,
                        lowStockAlerts: true,
                        lowStockThreshold: 10
                    },
                    security: {
                        sessionTimeout: 60,
                        passwordExpiry: 90,
                        requireStrongPassword: true,
                        twoFactorAuth: false
                    },
                    inventory: {
                        defaultCategory: '',
                        autoGenerateCode: true,
                        trackSerialNumbers: false,
                        allowNegativeStock: false
                    }
                });
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
            Alert.alert('Error', 'Error al cargar configuraciones');
        } finally {
            setLoading(false);
        }
    };

    const saveSettings = async () => {
        if (!settings) return;

        setSaving(true);        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}/api/settings`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(settings),
            });

            const data = await response.json();
            
            if (data.success) {
                Alert.alert('Éxito', 'Configuraciones guardadas correctamente');
            } else {
                Alert.alert('Error', data.message || 'Error al guardar configuraciones');
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            Alert.alert('Error', 'Error al guardar configuraciones');
        } finally {
            setSaving(false);
        }
    };

    const updateGeneralSetting = (key: keyof SettingsData['general'], value: string) => {
        if (!settings) return;
        setSettings({
            ...settings,
            general: {
                ...settings.general,
                [key]: value
            }
        });
    };

    const updateNotificationSetting = (key: keyof SettingsData['notifications'], value: boolean | number) => {
        if (!settings) return;
        setSettings({
            ...settings,
            notifications: {
                ...settings.notifications,
                [key]: value
            }
        });
    };

    const updateSecuritySetting = (key: keyof SettingsData['security'], value: boolean | number) => {
        if (!settings || !canEditSecurity) return;
        setSettings({
            ...settings,
            security: {
                ...settings.security,
                [key]: value
            }
        });
    };

    const updateInventorySetting = (key: keyof SettingsData['inventory'], value: boolean | string) => {
        if (!settings) return;
        setSettings({
            ...settings,
            inventory: {
                ...settings.inventory,
                [key]: value
            }
        });
    };

    const renderGeneralSettings = () => {
        if (!settings) return null;

        return (
            <View style={styles.sectionContent}>
                <Text style={styles.sectionTitle}>Configuración General</Text>
                
                <View style={styles.settingItem}>
                    <Text style={styles.settingLabel}>Nombre de la Aplicación</Text>
                    <TextInput
                        style={styles.settingInput}
                        value={settings.general.appName}
                        onChangeText={(value) => updateGeneralSetting('appName', value)}
                        placeholder="Nombre de la aplicación"
                    />
                </View>

                <View style={styles.settingItem}>
                    <Text style={styles.settingLabel}>Nombre de la Empresa</Text>
                    <TextInput
                        style={styles.settingInput}
                        value={settings.general.companyName}
                        onChangeText={(value) => updateGeneralSetting('companyName', value)}
                        placeholder="Nombre de la empresa"
                    />
                </View>

                <View style={styles.settingItem}>
                    <Text style={styles.settingLabel}>Moneda</Text>
                    <View style={styles.currencySelector}>
                        {['COP', 'USD', 'EUR'].map((currency) => (
                            <TouchableOpacity
                                key={currency}
                                style={[
                                    styles.currencyButton,
                                    settings.general.currency === currency && styles.selectedCurrency
                                ]}
                                onPress={() => updateGeneralSetting('currency', currency)}
                            >
                                <Text style={[
                                    styles.currencyButtonText,
                                    settings.general.currency === currency && styles.selectedCurrencyText
                                ]}>
                                    {currency}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.settingItem}>
                    <Text style={styles.settingLabel}>Idioma</Text>
                    <View style={styles.languageSelector}>
                        {[
                            { code: 'es', name: 'Español' },
                            { code: 'en', name: 'English' }
                        ].map((lang) => (
                            <TouchableOpacity
                                key={lang.code}
                                style={[
                                    styles.languageButton,
                                    settings.general.language === lang.code && styles.selectedLanguage
                                ]}
                                onPress={() => updateGeneralSetting('language', lang.code)}
                            >
                                <Text style={[
                                    styles.languageButtonText,
                                    settings.general.language === lang.code && styles.selectedLanguageText
                                ]}>
                                    {lang.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>
        );
    };

    const renderNotificationSettings = () => {
        if (!settings) return null;

        return (
            <View style={styles.sectionContent}>
                <Text style={styles.sectionTitle}>Configuración de Notificaciones</Text>
                
                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Notificaciones por Email</Text>
                    <Switch
                        value={settings.notifications.emailNotifications}
                        onValueChange={(value) => updateNotificationSetting('emailNotifications', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.notifications.emailNotifications ? '#fff' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Notificaciones Push</Text>
                    <Switch
                        value={settings.notifications.pushNotifications}
                        onValueChange={(value) => updateNotificationSetting('pushNotifications', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.notifications.pushNotifications ? '#fff' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Alertas de Stock Bajo</Text>
                    <Switch
                        value={settings.notifications.lowStockAlerts}
                        onValueChange={(value) => updateNotificationSetting('lowStockAlerts', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.notifications.lowStockAlerts ? '#fff' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.settingItem}>
                    <Text style={styles.settingLabel}>Umbral de Stock Bajo</Text>
                    <TextInput
                        style={styles.numberInput}
                        value={settings.notifications.lowStockThreshold.toString()}
                        onChangeText={(value) => updateNotificationSetting('lowStockThreshold', parseInt(value) || 0)}
                        placeholder="10"
                        keyboardType="numeric"
                    />
                </View>
            </View>
        );
    };

    const renderSecuritySettings = () => {
        if (!settings) return null;

        if (!canEditSecurity) {
            return (
                <View style={styles.accessDenied}>
                    <Text style={styles.accessDeniedText}>
                        Solo los administradores pueden modificar configuraciones de seguridad
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.sectionContent}>
                <Text style={styles.sectionTitle}>Configuración de Seguridad</Text>
                
                <View style={styles.settingItem}>
                    <Text style={styles.settingLabel}>Tiempo de Sesión (minutos)</Text>
                    <TextInput
                        style={styles.numberInput}
                        value={settings.security.sessionTimeout.toString()}
                        onChangeText={(value) => updateSecuritySetting('sessionTimeout', parseInt(value) || 60)}
                        placeholder="60"
                        keyboardType="numeric"
                    />
                </View>

                <View style={styles.settingItem}>
                    <Text style={styles.settingLabel}>Expiración de Contraseña (días)</Text>
                    <TextInput
                        style={styles.numberInput}
                        value={settings.security.passwordExpiry.toString()}
                        onChangeText={(value) => updateSecuritySetting('passwordExpiry', parseInt(value) || 90)}
                        placeholder="90"
                        keyboardType="numeric"
                    />
                </View>

                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Requerir Contraseña Fuerte</Text>
                    <Switch
                        value={settings.security.requireStrongPassword}
                        onValueChange={(value) => updateSecuritySetting('requireStrongPassword', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.security.requireStrongPassword ? '#fff' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Autenticación de Dos Factores</Text>
                    <Switch
                        value={settings.security.twoFactorAuth}
                        onValueChange={(value) => updateSecuritySetting('twoFactorAuth', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.security.twoFactorAuth ? '#fff' : '#f4f3f4'}
                    />
                </View>
            </View>
        );
    };

    const renderInventorySettings = () => {
        if (!settings) return null;

        return (
            <View style={styles.sectionContent}>
                <Text style={styles.sectionTitle}>Configuración de Inventario</Text>
                
                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Generar Códigos Automáticamente</Text>
                    <Switch
                        value={settings.inventory.autoGenerateCode}
                        onValueChange={(value) => updateInventorySetting('autoGenerateCode', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.inventory.autoGenerateCode ? '#fff' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Rastrear Números de Serie</Text>
                    <Switch
                        value={settings.inventory.trackSerialNumbers}
                        onValueChange={(value) => updateInventorySetting('trackSerialNumbers', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.inventory.trackSerialNumbers ? '#fff' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.switchItem}>
                    <Text style={styles.switchLabel}>Permitir Stock Negativo</Text>
                    <Switch
                        value={settings.inventory.allowNegativeStock}
                        onValueChange={(value) => updateInventorySetting('allowNegativeStock', value)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                        thumbColor={settings.inventory.allowNegativeStock ? '#fff' : '#f4f3f4'}
                    />
                </View>
            </View>
        );
    };

    const renderTabs = () => (
        <View style={styles.tabContainer}>
            <TouchableOpacity
                style={[styles.tab, activeSection === 'general' && styles.activeTab]}
                onPress={() => setActiveSection('general')}
            >
                <Text style={[styles.tabText, activeSection === 'general' && styles.activeTabText]}>
                    General
                </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
                style={[styles.tab, activeSection === 'notifications' && styles.activeTab]}
                onPress={() => setActiveSection('notifications')}
            >
                <Text style={[styles.tabText, activeSection === 'notifications' && styles.activeTabText]}>
                    Notificaciones
                </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
                style={[styles.tab, activeSection === 'security' && styles.activeTab]}
                onPress={() => setActiveSection('security')}
            >
                <Text style={[styles.tabText, activeSection === 'security' && styles.activeTabText]}>
                    Seguridad
                </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
                style={[styles.tab, activeSection === 'inventory' && styles.activeTab]}
                onPress={() => setActiveSection('inventory')}
            >
                <Text style={[styles.tabText, activeSection === 'inventory' && styles.activeTabText]}>
                    Inventario
                </Text>
            </TouchableOpacity>
        </View>
    );

    const renderContent = () => {
        if (loading) {
            return (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Cargando configuraciones...</Text>
                </View>
            );
        }

        switch (activeSection) {
            case 'general':
                return renderGeneralSettings();
            case 'notifications':
                return renderNotificationSettings();
            case 'security':
                return renderSecuritySettings();
            case 'inventory':
                return renderInventorySettings();
            default:
                return renderGeneralSettings();
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Text style={styles.backButtonText}>← Volver</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Configuraciones</Text>
                {!canEditSecurity && (
                    <Text style={styles.roleWarning}>Coordinador</Text>
                )}
            </View>

            {renderTabs()}

            <ScrollView style={styles.scrollContainer}>
                {renderContent()}
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.saveButton, saving && styles.disabledButton]}
                    onPress={saveSettings}
                    disabled={saving}
                >
                    <Text style={styles.saveButtonText}>
                        {saving ? 'Guardando...' : 'Guardar Configuraciones'}
                    </Text>
                </TouchableOpacity>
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
        backgroundColor: '#607D8B',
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
    roleWarning: {
        color: '#ffeb3b',
        fontSize: 12,
        fontWeight: 'bold',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        elevation: 2,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#607D8B',
    },
    tabText: {
        fontSize: 12,
        color: '#666',
        fontWeight: 'bold',
    },
    activeTabText: {
        color: '#607D8B',
    },
    scrollContainer: {
        flex: 1,
    },
    sectionContent: {
        backgroundColor: '#fff',
        margin: 16,
        padding: 16,
        borderRadius: 8,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 50,
    },
    loadingText: {
        fontSize: 16,
        color: '#666',
    },
    settingItem: {
        marginBottom: 20,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    settingInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 12,
        borderRadius: 8,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
    },
    numberInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 12,
        borderRadius: 8,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
        width: 100,
    },
    switchItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    switchLabel: {
        fontSize: 16,
        color: '#333',
        flex: 1,
    },
    currencySelector: {
        flexDirection: 'row',
        gap: 8,
    },
    currencyButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#f9f9f9',
    },
    selectedCurrency: {
        backgroundColor: '#607D8B',
        borderColor: '#607D8B',
    },
    currencyButtonText: {
        fontSize: 14,
        color: '#333',
        fontWeight: 'bold',
    },
    selectedCurrencyText: {
        color: '#fff',
    },
    languageSelector: {
        flexDirection: 'row',
        gap: 8,
    },
    languageButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#f9f9f9',
    },
    selectedLanguage: {
        backgroundColor: '#607D8B',
        borderColor: '#607D8B',
    },
    languageButtonText: {
        fontSize: 14,
        color: '#333',
        fontWeight: 'bold',
    },
    selectedLanguageText: {
        color: '#fff',
    },
    accessDenied: {
        backgroundColor: '#fff',
        margin: 16,
        padding: 40,
        borderRadius: 8,
        elevation: 2,
        alignItems: 'center',
    },
    accessDeniedText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
    },
    footer: {
        backgroundColor: '#fff',
        padding: 16,
        elevation: 4,
    },
    saveButton: {
        backgroundColor: '#4CAF50',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabledButton: {
        opacity: 0.6,
    },
});
