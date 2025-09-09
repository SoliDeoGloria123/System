import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { API_CONFIG } from './config/api';
import storageService from './SRC/services/storage-simple';

interface ReportData {
    totalUsers: number;
    totalCategories: number;
    totalSubcategories: number;
    totalProducts: number;
    totalProductValue: number;
    lowStockProducts: any[];
    usersByRole: {
        admin: number;
        coordinator: number;
    };
    productsByCategory: any[];
    recentActivity: any[];
}

interface ReportsModuleProps {
    userRole: string;
    onBack: () => void;
}

export default function ReportsModule({ userRole, onBack }: ReportsModuleProps) {
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectedReport, setSelectedReport] = useState<'dashboard' | 'inventory' | 'users' | 'activity'>('dashboard');

    useEffect(() => {
        fetchReportData();
    }, [selectedReport]);

        const fetchReportData = async () => {
        setLoading(true);
        try {
            const token = await storageService.getItem('token');
            const response = await fetch(`${API_CONFIG.BASE_URL}/api/reports/${selectedReport}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            if (data.success) {
                setReportData(data.data);
            } else {
                Alert.alert('Error', data.message || 'Error al cargar reporte');
            }
        } catch (error) {
            console.error('Error fetching report data:', error);
            Alert.alert('Error', 'Error al cargar los datos del reporte');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const renderDashboardReport = () => {
        if (!reportData) return null;

        return (
            <View style={styles.reportContent}>
                <Text style={styles.reportTitle}>Dashboard General</Text>
                
                <View style={styles.statsGrid}>
                    <View style={[styles.statCard, styles.primaryCard]}>
                        <Text style={styles.statNumber}>{reportData.totalProducts}</Text>
                        <Text style={styles.statLabel}>Productos Totales</Text>
                    </View>
                    
                    <View style={[styles.statCard, styles.successCard]}>
                        <Text style={styles.statNumber}>{reportData.totalCategories}</Text>
                        <Text style={styles.statLabel}>Categorías</Text>
                    </View>
                    
                    <View style={[styles.statCard, styles.infoCard]}>
                        <Text style={styles.statNumber}>{reportData.totalSubcategories}</Text>
                        <Text style={styles.statLabel}>Subcategorías</Text>
                    </View>
                      {userRole === 'admin' && (
                        <View style={[styles.statCard, styles.warningCard]}>
                            <Text style={styles.statNumber}>{reportData.totalUsers || 0}</Text>
                            <Text style={styles.statLabel}>Usuarios</Text>
                        </View>
                    )}
                </View>

                <View style={styles.valueCard}>
                    <Text style={styles.valueTitle}>Valor Total del Inventario</Text>
                    <Text style={styles.valueAmount}>{formatCurrency(reportData.totalProductValue)}</Text>
                </View>

                {reportData.lowStockProducts && reportData.lowStockProducts.length > 0 && (
                    <View style={styles.alertCard}>
                        <Text style={styles.alertTitle}>⚠️ Productos con Stock Bajo</Text>
                        {reportData.lowStockProducts.map((product: any, index: number) => (
                            <View key={index} style={styles.alertItem}>
                                <Text style={styles.alertProductName}>{product.name}</Text>
                                <Text style={styles.alertProductStock}>Stock: {product.stock}</Text>
                            </View>
                        ))}
                    </View>
                )}
            </View>
        );
    };

    const renderInventoryReport = () => {
        if (!reportData) return null;

        return (
            <View style={styles.reportContent}>
                <Text style={styles.reportTitle}>Reporte de Inventario</Text>
                
                <View style={styles.inventoryStats}>
                    <View style={styles.inventoryCard}>
                        <Text style={styles.inventoryNumber}>{reportData.totalProducts}</Text>
                        <Text style={styles.inventoryLabel}>Total de Productos</Text>
                    </View>
                    
                    <View style={styles.inventoryCard}>
                        <Text style={styles.inventoryNumber}>{formatCurrency(reportData.totalProductValue)}</Text>
                        <Text style={styles.inventoryLabel}>Valor Total</Text>
                    </View>
                </View>

                {reportData.productsByCategory && (
                    <View style={styles.categorySection}>
                        <Text style={styles.sectionTitle}>Productos por Categoría</Text>
                        {reportData.productsByCategory.map((category: any, index: number) => (
                            <View key={index} style={styles.categoryItem}>
                                <Text style={styles.categoryName}>{category._id}</Text>
                                <View style={styles.categoryStats}>
                                    <Text style={styles.categoryCount}>{category.count} productos</Text>
                                    <Text style={styles.categoryValue}>{formatCurrency(category.totalValue)}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}
            </View>
        );
    };

    const renderUsersReport = () => {
        if (userRole !== 'admin') {
            return (
                <View style={styles.accessDenied}>
                    <Text style={styles.accessDeniedText}>
                        Solo los administradores pueden ver reportes de usuarios
                    </Text>
                </View>
            );
        }

        if (!reportData) return null;

        return (
            <View style={styles.reportContent}>
                <Text style={styles.reportTitle}>Reporte de Usuarios</Text>
                
                <View style={styles.userStats}>
                    <View style={styles.userCard}>
                        <Text style={styles.userNumber}>{reportData.totalUsers}</Text>
                        <Text style={styles.userLabel}>Total de Usuarios</Text>
                    </View>
                </View>                <View style={styles.roleSection}>
                    <Text style={styles.sectionTitle}>Usuarios por Rol</Text>
                    <View style={styles.roleItem}>
                        <Text style={styles.roleName}>Administradores</Text>
                        <Text style={styles.roleCount}>{reportData?.usersByRole?.admin || 0}</Text>
                    </View>
                    <View style={styles.roleItem}>
                        <Text style={styles.roleName}>Coordinadores</Text>
                        <Text style={styles.roleCount}>{reportData?.usersByRole?.coordinator || 0}</Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderActivityReport = () => {
        if (!reportData) return null;

        return (
            <View style={styles.reportContent}>
                <Text style={styles.reportTitle}>Actividad Reciente</Text>
                
                {reportData.recentActivity && reportData.recentActivity.length > 0 ? (
                    <View style={styles.activitySection}>
                        {reportData.recentActivity.map((activity: any, index: number) => (
                            <View key={index} style={styles.activityItem}>
                                <Text style={styles.activityAction}>{activity.action}</Text>
                                <Text style={styles.activityDate}>
                                    {new Date(activity.date).toLocaleString()}
                                </Text>
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.noActivity}>
                        <Text style={styles.noActivityText}>No hay actividad reciente registrada</Text>
                    </View>
                )}
            </View>
        );
    };

    const renderReportTabs = () => (
        <View style={styles.tabContainer}>
            <TouchableOpacity
                style={[styles.tab, selectedReport === 'dashboard' && styles.activeTab]}
                onPress={() => setSelectedReport('dashboard')}
            >
                <Text style={[styles.tabText, selectedReport === 'dashboard' && styles.activeTabText]}>
                    Dashboard
                </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
                style={[styles.tab, selectedReport === 'inventory' && styles.activeTab]}
                onPress={() => setSelectedReport('inventory')}
            >
                <Text style={[styles.tabText, selectedReport === 'inventory' && styles.activeTabText]}>
                    Inventario
                </Text>
            </TouchableOpacity>
            
            {userRole === 'admin' && (
                <TouchableOpacity
                    style={[styles.tab, selectedReport === 'users' && styles.activeTab]}
                    onPress={() => setSelectedReport('users')}
                >
                    <Text style={[styles.tabText, selectedReport === 'users' && styles.activeTabText]}>
                        Usuarios
                    </Text>
                </TouchableOpacity>
            )}
            
            <TouchableOpacity
                style={[styles.tab, selectedReport === 'activity' && styles.activeTab]}
                onPress={() => setSelectedReport('activity')}
            >
                <Text style={[styles.tabText, selectedReport === 'activity' && styles.activeTabText]}>
                    Actividad
                </Text>
            </TouchableOpacity>
        </View>
    );

    const renderContent = () => {
        if (loading) {
            return (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Cargando reporte...</Text>
                </View>
            );
        }

        switch (selectedReport) {
            case 'dashboard':
                return renderDashboardReport();
            case 'inventory':
                return renderInventoryReport();
            case 'users':
                return renderUsersReport();
            case 'activity':
                return renderActivityReport();
            default:
                return renderDashboardReport();
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Text style={styles.backButtonText}>← Volver</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Reportes y Estadísticas</Text>
            </View>

            {renderReportTabs()}

            <ScrollView style={styles.scrollContainer}>
                {renderContent()}
            </ScrollView>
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
        backgroundColor: '#FF5722',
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
        borderBottomColor: '#FF5722',
    },
    tabText: {
        fontSize: 14,
        color: '#666',
        fontWeight: 'bold',
    },
    activeTabText: {
        color: '#FF5722',
    },
    scrollContainer: {
        flex: 1,
    },
    reportContent: {
        padding: 16,
    },
    reportTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
        textAlign: 'center',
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
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
    },
    statCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 3,
        minWidth: '45%',
        flex: 1,
    },
    primaryCard: {
        borderLeftWidth: 4,
        borderLeftColor: '#2196F3',
    },
    successCard: {
        borderLeftWidth: 4,
        borderLeftColor: '#4CAF50',
    },
    infoCard: {
        borderLeftWidth: 4,
        borderLeftColor: '#FF9800',
    },
    warningCard: {
        borderLeftWidth: 4,
        borderLeftColor: '#9C27B0',
    },
    statNumber: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
    valueCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 3,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#4CAF50',
    },
    valueTitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 8,
    },
    valueAmount: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    alertCard: {
        backgroundColor: '#fff3cd',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ffeaa7',
    },
    alertTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#856404',
        marginBottom: 12,
    },
    alertItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
    },
    alertProductName: {
        fontSize: 14,
        color: '#856404',
        flex: 1,
    },
    alertProductStock: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#d63031',
    },
    inventoryStats: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    inventoryCard: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 3,
    },
    inventoryNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    inventoryLabel: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
    },
    categorySection: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
    },
    categoryItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    categoryName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
    },
    categoryStats: {
        alignItems: 'flex-end',
    },
    categoryCount: {
        fontSize: 14,
        color: '#666',
    },
    categoryValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    accessDenied: {
        padding: 40,
        alignItems: 'center',
    },
    accessDeniedText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
    },
    userStats: {
        marginBottom: 20,
    },
    userCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: '#9C27B0',
    },
    userNumber: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    userLabel: {
        fontSize: 14,
        color: '#666',
    },
    roleSection: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        elevation: 3,
    },
    roleItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    roleName: {
        fontSize: 16,
        color: '#333',
    },
    roleCount: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#9C27B0',
    },
    activitySection: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        elevation: 3,
    },
    activityItem: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    activityAction: {
        fontSize: 14,
        color: '#333',
        marginBottom: 4,
    },
    activityDate: {
        fontSize: 12,
        color: '#666',
    },
    noActivity: {
        backgroundColor: '#fff',
        padding: 40,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 3,
    },
    noActivityText: {
        fontSize: 16,
        color: '#666',
    },
});
