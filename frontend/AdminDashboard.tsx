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
import UsersModule from './UsersModule';
import ReportsModule from './ReportsModule';
import SettingsModule from './SettingsModule';

interface AdminDashboardProps {
    userData: any;
    onLogout: () => void;
    onNavigate: (module: string) => void;
    currentModule?: string;
    onBack?: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ userData, onLogout, onNavigate, currentModule, onBack }) => {
    // Renderizar módulo específico si está seleccionado
    if (currentModule && onBack) {
        switch (currentModule) {
            case 'categories':
                return <CategoriesModule userRole="admin" onBack={onBack} />;
            case 'subcategories':
                return <SubcategoriesModule userRole="admin" onBack={onBack} />;
            case 'products':
                return <ProductsModule userRole="admin" onBack={onBack} />;
            case 'users':
                return <UsersModule userRole="admin" onBack={onBack} />;
            case 'reports':
                return <ReportsModule userRole="admin" onBack={onBack} />;
            case 'settings':
                return <SettingsModule userRole="admin" onBack={onBack} />;
            default:
                break;
        }
    }
    const adminModules = [
        {
            title: '👥 Gestión de Usuarios',
            description: 'Crear, editar y eliminar usuarios del sistema',
            module: 'users',
            color: '#4CAF50'
        },
        {
            title: '📂 Gestión de Categorías',
            description: 'Administrar categorías de productos',
            module: 'categories',
            color: '#2196F3'
        },
        {
            title: '📁 Gestión de Subcategorías',
            description: 'Administrar subcategorías de productos',
            module: 'subcategories',
            color: '#FF9800'
        },
        {
            title: '📦 Gestión de Productos',
            description: 'Crear, editar y eliminar productos',
            module: 'products',
            color: '#9C27B0'
        },
        {
            title: '📊 Reportes',
            description: 'Ver estadísticas y reportes del sistema',
            module: 'reports',
            color: '#607D8B'
        },
        {
            title: '⚙️ Configuración',
            description: 'Configuraciones generales del sistema',
            module: 'settings',
            color: '#795548'
        }
    ];

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>¡Bienvenido Administrador!</Text>
                <Text style={styles.userInfo}>
                    {userData?.firstName} {userData?.lastName}
                </Text>
                <Text style={styles.roleText}>Rol: Administrador</Text>
            </View>

            <View style={styles.statusContainer}>
                <Text style={styles.statusTitle}>Estado del Sistema</Text>
                <Text style={styles.statusText}>✅ Frontend: Operativo</Text>
                <Text style={styles.statusText}>✅ Backend: Conectado (Puerto 5000)</Text>
                <Text style={styles.statusText}>✅ MongoDB: Conectado</Text>
                <Text style={styles.statusText}>✅ Autenticación: Activa</Text>
            </View>

            <View style={styles.modulesContainer}>
                <Text style={styles.modulesTitle}>Módulos Disponibles</Text>
                
                {adminModules.map((module, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[styles.moduleCard, { borderLeftColor: module.color }]}
                        onPress={() => onNavigate(module.module)}
                    >
                        <Text style={styles.moduleTitle}>{module.title}</Text>
                        <Text style={styles.moduleDescription}>{module.description}</Text>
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
        backgroundColor: '#4CAF50',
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
        color: '#e8f5e8',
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
        marginBottom: 8,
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

export default AdminDashboard;
