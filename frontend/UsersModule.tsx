import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { API_CONFIG } from './config/api';
import storageService from './SRC/services/storage-simple';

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
}

export default function UsersModule({ userRole, onBack }: UsersModuleProps) {
    const [users, setUsers] = useState<User[]>([]);
    const [username, setUsername] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState<'admin' | 'coordinator'>('coordinator');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Solo admin puede acceder a este módulo
    if (userRole !== 'admin') {
        return (
            <View style={styles.accessDeniedContainer}>
                <Text style={styles.accessDeniedTitle}>Acceso Denegado</Text>
                <Text style={styles.accessDeniedText}>
                    Solo los administradores pueden gestionar usuarios
                </Text>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Text style={styles.backButtonText}>← Volver al Dashboard</Text>
                </TouchableOpacity>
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
    };

    const renderUser = ({ item }: { item: User }) => (
        <View style={[styles.itemContainer, !item.isActive && styles.inactiveUser]}>
            <View style={styles.itemContent}>
                <View style={styles.userHeader}>
                    <Text style={styles.itemName}>{item.firstName} {item.lastName}</Text>
                    <View style={[
                        styles.roleTag, 
                        item.role === 'admin' ? styles.adminTag : styles.coordinatorTag
                    ]}>
                        <Text style={styles.roleTagText}>
                            {item.role === 'admin' ? 'Administrador' : 'Coordinador'}
                        </Text>
                    </View>
                </View>
                <Text style={styles.itemUsername}>@{item.username}</Text>
                <Text style={styles.itemEmail}>{item.email}</Text>
                <View style={styles.statusContainer}>
                    <Text style={[
                        styles.itemStatus,
                        item.isActive ? styles.activeStatus : styles.inactiveStatus
                    ]}>
                        {item.isActive ? '● Activo' : '● Inactivo'}
                    </Text>
                    <Text style={styles.itemDate}>
                        Creado: {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                </View>
            </View>
            <View style={styles.itemActions}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(item)}
                >
                    <Text style={styles.buttonText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={item.isActive ? styles.deactivateButton : styles.activateButton}
                    onPress={() => handleToggleActive(item._id, item.isActive)}
                >
                    <Text style={styles.buttonText}>
                        {item.isActive ? 'Desactivar' : 'Activar'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item._id, item.username)}
                >
                    <Text style={styles.buttonText}>Eliminar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderRoleSelector = () => (
        <View style={styles.selectorContainer}>
            <Text style={styles.selectorLabel}>Rol del usuario:</Text>
            <View style={styles.roleButtons}>
                <TouchableOpacity
                    style={[
                        styles.roleButton,
                        selectedRole === 'coordinator' && styles.selectedRoleButton
                    ]}
                    onPress={() => setSelectedRole('coordinator')}
                >
                    <Text style={[
                        styles.roleButtonText,
                        selectedRole === 'coordinator' && styles.selectedRoleButtonText
                    ]}>
                        Coordinador
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[
                        styles.roleButton,
                        selectedRole === 'admin' && styles.selectedRoleButton
                    ]}
                    onPress={() => setSelectedRole('admin')}
                >
                    <Text style={[
                        styles.roleButtonText,
                        selectedRole === 'admin' && styles.selectedRoleButtonText
                    ]}>
                        Administrador
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.headerBackButton} onPress={onBack}>
                    <Text style={styles.headerBackButtonText}>← Volver</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Gestión de Usuarios</Text>
            </View>

            <ScrollView style={styles.formContainer}>
                <Text style={styles.formTitle}>
                    {editingId ? 'Editar Usuario' : 'Nuevo Usuario'}
                </Text>
                
                <View style={styles.row}>
                    <TextInput
                        style={[styles.input, styles.halfInput]}
                        placeholder="Nombre"
                        value={firstName}
                        onChangeText={setFirstName}
                    />
                    <TextInput
                        style={[styles.input, styles.halfInput]}
                        placeholder="Apellido"
                        value={lastName}
                        onChangeText={setLastName}
                    />
                </View>

                <TextInput
                    style={styles.input}
                    placeholder="Nombre de usuario"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />
                
                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <TextInput
                    style={styles.input}
                    placeholder={editingId ? "Nueva contraseña (opcional)" : "Contraseña"}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                {renderRoleSelector()}

                <View style={styles.formButtons}>
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.disabledButton]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        <Text style={styles.submitButtonText}>
                            {loading ? 'Procesando...' : (editingId ? 'Actualizar' : 'Crear')}
                        </Text>
                    </TouchableOpacity>
                    
                    {editingId && (
                        <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                            <Text style={styles.cancelButtonText}>Cancelar</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>

            <View style={styles.listContainer}>
                <Text style={styles.listTitle}>Usuarios ({users.length})</Text>
                <FlatList
                    data={users}
                    renderItem={renderUser}
                    keyExtractor={(item) => item._id}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    accessDeniedContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        padding: 20,
    },
    accessDeniedTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f44336',
        marginBottom: 16,
    },
    accessDeniedText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#9C27B0',
        padding: 16,
        paddingTop: 50,
    },
    headerBackButton: {
        marginRight: 16,
        padding: 8,
    },
    headerBackButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    backButton: {
        backgroundColor: '#2196F3',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        minWidth: 150,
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
    formContainer: {
        backgroundColor: '#fff',
        margin: 16,
        padding: 16,
        borderRadius: 8,
        elevation: 2,
        maxHeight: 400,
    },
    formTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    halfInput: {
        flex: 1,
    },
    selectorContainer: {
        marginBottom: 16,
    },
    selectorLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    roleButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    roleButton: {
        flex: 1,
        backgroundColor: '#f0f0f0',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
        alignItems: 'center',
    },
    selectedRoleButton: {
        backgroundColor: '#9C27B0',
        borderColor: '#9C27B0',
    },
    roleButtonText: {
        color: '#333',
        fontSize: 14,
        fontWeight: 'bold',
    },
    selectedRoleButtonText: {
        color: '#fff',
    },
    formButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    submitButton: {
        flex: 1,
        backgroundColor: '#4CAF50',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelButton: {
        flex: 1,
        backgroundColor: '#ff9800',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabledButton: {
        opacity: 0.6,
    },
    listContainer: {
        flex: 1,
        backgroundColor: '#fff',
        margin: 16,
        marginTop: 0,
        padding: 16,
        borderRadius: 8,
        elevation: 2,
    },
    listTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#333',
    },
    itemContainer: {
        backgroundColor: '#f9f9f9',
        padding: 16,
        borderRadius: 8,
        marginBottom: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#9C27B0',
    },
    inactiveUser: {
        opacity: 0.7,
        borderLeftColor: '#ccc',
    },
    itemContent: {
        marginBottom: 12,
    },
    userHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    itemName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
    },
    roleTag: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    adminTag: {
        backgroundColor: '#f44336',
    },
    coordinatorTag: {
        backgroundColor: '#2196F3',
    },
    roleTagText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    itemUsername: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    itemEmail: {
        fontSize: 14,
        color: '#2196F3',
        marginBottom: 8,
    },
    statusContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemStatus: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    activeStatus: {
        color: '#4CAF50',
    },
    inactiveStatus: {
        color: '#f44336',
    },
    itemDate: {
        fontSize: 12,
        color: '#999',
    },
    itemActions: {
        flexDirection: 'row',
        gap: 8,
    },
    editButton: {
        flex: 1,
        backgroundColor: '#ff9800',
        padding: 8,
        borderRadius: 6,
        alignItems: 'center',
    },
    activateButton: {
        flex: 1,
        backgroundColor: '#4CAF50',
        padding: 8,
        borderRadius: 6,
        alignItems: 'center',
    },
    deactivateButton: {
        flex: 1,
        backgroundColor: '#ff5722',
        padding: 8,
        borderRadius: 6,
        alignItems: 'center',
    },
    deleteButton: {
        flex: 1,
        backgroundColor: '#f44336',
        padding: 8,
        borderRadius: 6,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
});
