import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
} from 'react-native';
import CategoriesModule from './CategoriesModule';
import SubcategoriesModule from './SubcategoriesModule';
import ProductsModule from './ProductsModule';
import ReportsModule from './ReportsModule';

interface CoordinatorDashboardProps {
    userData: any;
    onLogout: () => void;
    onNavigate: (module: string) => void;
    currentModule?: string;
    onBack?: () => void;
}

const CoordinatorDashboard: React.FC<CoordinatorDashboardProps> = ({ userData, onLogout, onNavigate, currentModule, onBack }) => {
    // Renderizar módulo específico si está seleccionado
    if (currentModule && onBack) {
        switch (currentModule) {
            case 'categories':
                return <CategoriesModule userRole="coordinator" onBack={onBack} />;
            case 'subcategories':
                return <SubcategoriesModule userRole="coordinator" onBack={onBack} />;
            case 'products':
                return <ProductsModule userRole="coordinator" onBack={onBack} />;
            case 'reports':
                return <ReportsModule userRole="coordinator" onBack={onBack} />;
            default:
                break;
        }
    }
    const coordinatorModules = [
        {
            title: '📂 Gestión de Categorías',
            description: 'Ver y editar categorías de productos',
            module: 'categories',
            color: '#2196F3',
            permissions: 'Ver, Crear, Editar'
        },
        {
            title: '📁 Gestión de Subcategorías',
            description: 'Administrar subcategorías de productos',
            module: 'subcategories',
            color: '#FF9800',
            permissions: 'Ver, Crear, Editar'
        },
        {
            title: '📦 Gestión de Productos',
            description: 'Ver y editar productos (sin eliminar)',
            module: 'products',
            color: '#9C27B0',
            permissions: 'Ver, Crear, Editar'
        },
        {
            title: '📊 Reportes Básicos',
            description: 'Ver reportes y estadísticas básicas',
            module: 'reports',
            color: '#607D8B',
            permissions: 'Solo Lectura'
        }
    ];

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>¡Bienvenido Coordinador!</Text>
                <Text style={styles.userInfo}>
                    {userData?.firstName} {userData?.lastName}
                </Text>
                <Text style={styles.roleText}>Rol: Coordinador</Text>
            </View>

            <View style={styles.statusContainer}>
                <Text style={styles.statusTitle}>Estado del Sistema</Text>
                <Text style={styles.statusText}>✅ Frontend: Operativo</Text>
                <Text style={styles.statusText}>✅ Backend: Conectado</Text>
                <Text style={styles.statusText}>✅ Autenticación: Activa</Text>
                <Text style={styles.statusText}>⚠️ Permisos: Limitados (Coordinador)</Text>
            </View>

            <View style={styles.permissionsContainer}>
                <Text style={styles.permissionsTitle}>📋 Tus Permisos</Text>
                <View style={styles.permissionRow}>
                    <Text style={styles.permissionIcon}>✅</Text>
                    <Text style={styles.permissionText}>Gestionar categorías y subcategorías</Text>
                </View>
                <View style={styles.permissionRow}>
                    <Text style={styles.permissionIcon}>✅</Text>
                    <Text style={styles.permissionText}>Crear y editar productos</Text>
                </View>
                <View style={styles.permissionRow}>
                    <Text style={styles.permissionIcon}>✅</Text>
                    <Text style={styles.permissionText}>Ver reportes básicos</Text>
                </View>
                <View style={styles.permissionRow}>
                    <Text style={styles.permissionIcon}>❌</Text>
                    <Text style={[styles.permissionText, styles.deniedText]}>Gestionar usuarios (Solo Admin)</Text>
                </View>
                <View style={styles.permissionRow}>
                    <Text style={styles.permissionIcon}>❌</Text>
                    <Text style={[styles.permissionText, styles.deniedText]}>Eliminar productos (Solo Admin)</Text>
                </View>
            </View>

            <View style={styles.modulesContainer}>
                <Text style={styles.modulesTitle}>Módulos Disponibles</Text>
                
                {coordinatorModules.map((module, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[styles.moduleCard, { borderLeftColor: module.color }]}
                        onPress={() => onNavigate(module.module)}
                    >
                        <Text style={styles.moduleTitle}>{module.title}</Text>
                        <Text style={styles.moduleDescription}>{module.description}</Text>
                        <Text style={styles.modulePermissions}>
                            Permisos: {module.permissions}
                        </Text>
                        <Text style={[styles.moduleAction, { color: module.color }]}>
                            Acceder →
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
                <Text style={styles.logoutButtonText}>🚪 Cerrar Sesión</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f7fa',
    },
    header: {
        backgroundColor: '#FF9800',
        padding: 20,
        alignItems: 'center',
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    userInfo: {
        fontSize: 18,
        color: '#fff',
        marginBottom: 5,
    },
    roleText: {
        fontSize: 14,
        color: '#fff3e0',
    },
    statusContainer: {
        backgroundColor: '#fff',
        margin: 15,
        padding: 15,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    statusText: {
        fontSize: 14,
        marginBottom: 5,
        color: '#2d5a2d',
    },
    permissionsContainer: {
        backgroundColor: '#fff',
        margin: 15,
        marginTop: 0,
        padding: 15,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    permissionsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
    },
    permissionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    permissionIcon: {
        fontSize: 16,
        marginRight: 10,
        width: 20,
    },
    permissionText: {
        fontSize: 14,
        color: '#333',
        flex: 1,
    },
    deniedText: {
        color: '#999',
        textDecorationLine: 'line-through',
    },
    modulesContainer: {
        padding: 15,
    },
    modulesTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
    },
    moduleCard: {
        backgroundColor: '#fff',
        padding: 15,
        marginBottom: 10,
        borderRadius: 10,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    moduleTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#333',
    },
    moduleDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    modulePermissions: {
        fontSize: 12,
        color: '#888',
        marginBottom: 8,
        fontStyle: 'italic',
    },
    moduleAction: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    logoutButton: {
        backgroundColor: '#f44336',
        margin: 15,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    logoutButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default CoordinatorDashboard;
