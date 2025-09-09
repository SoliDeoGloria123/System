import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
  Switch,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './SimpleAuthContext';
import AnimatedBackground from './components/AnimatedBackground';
import { 
  adminApiService, 
  User, 
  Category, 
  Subcategory, 
  Product, 
  DashboardStats 
} from './services/adminApi';

const { width, height } = Dimensions.get('window');

const FunctionalAdminDashboard: React.FC = () => {
  const { logout, user } = useAuth();
  const [activeModule, setActiveModule] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  
  // Estados para datos del backend
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Estados para modales y formularios
  const [showUserModal, setShowUserModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showSubcategoryModal, setShowSubcategoryModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  // Estados para formularios
  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    role: 'user' as 'admin' | 'coordinator' | 'user',
    isActive: true
  });
  
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    isActive: true
  });
  
  const [subcategoryForm, setSubcategoryForm] = useState({
    name: '',
    description: '',
    categoryId: '',
    isActive: true
  });
  
  const [productForm, setProductForm] = useState({
    sku: '',
    name: '',
    description: '',
    price: '',
    stock: '',
    minStock: '',
    categoryId: '',
    subcategoryId: '',
    isActive: true
  });

  // Cargar datos al cambiar de módulo
  useEffect(() => {
    loadModuleData();
  }, [activeModule]);

    const loadModuleData = async () => {
    setLoading(true);
    try {
      switch (activeModule) {
        case 'dashboard':
          const stats = await adminApiService.getDashboardStats();
          setDashboardStats(stats);
          break;
        case 'users':
          const usersData = await adminApiService.getUsers();
          setUsers(usersData);
          break;
        case 'categories':
          const categoriesData = await adminApiService.getCategories();
          setCategories(categoriesData);
          break;
        case 'subcategories':
          const subcategoriesData = await adminApiService.getSubcategories();
          setSubcategories(subcategoriesData);
          break;
        case 'products':
          const productsData = await adminApiService.getProducts();
          setProducts(productsData);
          // También cargar categorías para el formulario
          const categoriesForProducts = await adminApiService.getCategories();
          setCategories(categoriesForProducts);
          break;
      }
    } catch (error) {
      console.error('Error loading module data:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  // Funciones CRUD para usuarios
  const handleCreateUser = async () => {
    if (!userForm.username || !userForm.email) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }

    try {
      setLoading(true);
      await adminApiService.createUser(userForm);
      setShowUserModal(false);
      resetUserForm();
      loadModuleData(); // Recargar datos
      Alert.alert('Éxito', 'Usuario creado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear el usuario');
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingItem(user);
    setUserForm({
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
    setShowUserModal(true);
  };

  const handleUpdateUser = async () => {
    if (!editingItem) return;

    try {
      setLoading(true);
      await adminApiService.updateUser(editingItem.id, userForm);
      setShowUserModal(false);
      setEditingItem(null);
      resetUserForm();
      loadModuleData();
      Alert.alert('Éxito', 'Usuario actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el usuario');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = (user: User) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que deseas eliminar al usuario ${user.username}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await adminApiService.deleteUser(user.id);
              loadModuleData();
              Alert.alert('Éxito', 'Usuario eliminado correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el usuario');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const resetUserForm = () => {
    setUserForm({
      username: '',
      email: '',
      role: 'user',
      isActive: true
    });
  };

  // Funciones CRUD para productos
  const resetProductForm = () => {
    setProductForm({
      sku: '',
      name: '',
      description: '',
      price: '',
      stock: '',
      minStock: '',
      categoryId: '',
      subcategoryId: '',
      isActive: true
    });
  };

  const handleCreateProduct = async () => {
    if (!productForm.sku || !productForm.name || !productForm.price) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }

    try {
      setLoading(true);
      await adminApiService.createProduct({
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock) || 0,
        minStock: parseInt(productForm.minStock) || 0,
        categoryId: parseInt(productForm.categoryId) || 1,
        subcategoryId: parseInt(productForm.subcategoryId) || 1,
      });
      setShowProductModal(false);
      resetProductForm();
      loadModuleData();
      Alert.alert('Éxito', 'Producto creado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear el producto');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingItem(product);
    setProductForm({
      sku: product.sku,
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      minStock: product.minStock.toString(),
      categoryId: product.categoryId.toString(),
      subcategoryId: product.subcategoryId.toString(),
      isActive: product.isActive
    });
    setShowProductModal(true);
  };

  const handleUpdateProduct = async () => {
    if (!editingItem) return;

    try {
      setLoading(true);
      await adminApiService.updateProduct(editingItem.id, {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock) || 0,
        minStock: parseInt(productForm.minStock) || 0,
        categoryId: parseInt(productForm.categoryId) || 1,
        subcategoryId: parseInt(productForm.subcategoryId) || 1,
      });
      setShowProductModal(false);
      setEditingItem(null);
      resetProductForm();
      loadModuleData();
      Alert.alert('Éxito', 'Producto actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el producto');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = (product: Product) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que deseas eliminar el producto ${product.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await adminApiService.deleteProduct(product.id);
              loadModuleData();
              Alert.alert('Éxito', 'Producto eliminado correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el producto');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  // Funciones CRUD para categorías
  const resetCategoryForm = () => {
    setCategoryForm({
      name: '',
      description: '',
      isActive: true
    });
  };

  const handleCreateCategory = async () => {
    if (!categoryForm.name) {
      Alert.alert('Error', 'Por favor ingresa el nombre de la categoría');
      return;
    }

    try {
      setLoading(true);
      await adminApiService.createCategory(categoryForm);
      setShowCategoryModal(false);
      resetCategoryForm();
      loadModuleData();
      Alert.alert('Éxito', 'Categoría creada correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear la categoría');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingItem(category);
    setCategoryForm({
      name: category.name,
      description: category.description,
      isActive: category.isActive
    });
    setShowCategoryModal(true);
  };

  const handleUpdateCategory = async () => {
    if (!editingItem) return;

    try {
      setLoading(true);
      await adminApiService.updateCategory(editingItem.id, categoryForm);
      setShowCategoryModal(false);
      setEditingItem(null);
      resetCategoryForm();
      loadModuleData();
      Alert.alert('Éxito', 'Categoría actualizada correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar la categoría');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = (category: Category) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que deseas eliminar la categoría ${category.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await adminApiService.deleteCategory(category.id);
              loadModuleData();
              Alert.alert('Éxito', 'Categoría eliminada correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la categoría');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  // Funciones CRUD para subcategorías
  const resetSubcategoryForm = () => {
    setSubcategoryForm({
      name: '',
      description: '',
      categoryId: '',
      isActive: true
    });
  };

  const handleCreateSubcategory = async () => {
    if (!subcategoryForm.name || !subcategoryForm.categoryId) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }

    try {
      setLoading(true);
      await adminApiService.createSubcategory({
        ...subcategoryForm,
        categoryId: parseInt(subcategoryForm.categoryId),
      });
      setShowSubcategoryModal(false);
      resetSubcategoryForm();
      loadModuleData();
      Alert.alert('Éxito', 'Subcategoría creada correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear la subcategoría');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubcategory = (subcategory: Subcategory) => {
    setEditingItem(subcategory);
    setSubcategoryForm({
      name: subcategory.name,
      description: subcategory.description,
      categoryId: subcategory.categoryId.toString(),
      isActive: subcategory.isActive
    });
    setShowSubcategoryModal(true);
  };

  const handleUpdateSubcategory = async () => {
    if (!editingItem) return;

    try {
      setLoading(true);
      await adminApiService.updateSubcategory(editingItem.id, {
        ...subcategoryForm,
        categoryId: parseInt(subcategoryForm.categoryId),
      });
      setShowSubcategoryModal(false);
      setEditingItem(null);
      resetSubcategoryForm();
      loadModuleData();
      Alert.alert('Éxito', 'Subcategoría actualizada correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar la subcategoría');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSubcategory = (subcategory: Subcategory) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que deseas eliminar la subcategoría ${subcategory.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await adminApiService.deleteSubcategory(subcategory.id);
              loadModuleData();
              Alert.alert('Éxito', 'Subcategoría eliminada correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la subcategoría');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const menuItems = [
    { id: 'dashboard', title: 'Dashboard Principal', icon: 'bar-chart', description: 'Estadísticas generales' },
    { id: 'users', title: 'Gestión de Usuarios', icon: 'people', description: 'Administrar usuarios' },
    { id: 'categories', title: 'Categorías', icon: 'folder-open', description: 'Gestión de categorías' },
    { id: 'subcategories', title: 'Subcategorías', icon: 'folder', description: 'Gestión de subcategorías' },
    { id: 'products', title: 'Productos', icon: 'cube', description: 'Gestión de productos' },
    { id: 'reports', title: 'Reportes', icon: 'document-text', description: 'Reportes avanzados' },
    { id: 'settings', title: 'Configuraciones', icon: 'settings', description: 'Configuración del sistema' },
  ];

  const stats = [
    { title: 'Total Usuarios', value: '156', change: '+12%', icon: 'people', color: '#1b62fc' },
    { title: 'Productos Activos', value: '2,847', change: '+8%', icon: 'cube', color: '#10b981' },
    { title: 'Categorías', value: '24', change: '+2', icon: 'folder-open', color: '#8b5cf6' },
    { title: 'Valor Inventario', value: '$1,245,890', change: '+15%', icon: 'cash', color: '#f59e0b' },
  ];

  const handleLogout = async () => {
    await logout();
  };

  const renderDashboard = () => (
    <View style={styles.moduleContainer}>
      <Text style={styles.moduleTitle}>Dashboard Principal</Text>
      <Text style={styles.moduleSubtitle}>Panel de control administrativo</Text>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1b62fc" />
          <Text style={styles.loadingText}>Cargando estadísticas...</Text>
        </View>
      ) : (
        <ScrollView style={styles.statsContainer}>
          {dashboardStats && [
            {
              title: 'Total Usuarios',
              value: dashboardStats.totalUsers.toString(),
              change: '+12%',
              icon: 'people',
              color: '#1b62fc'
            },
            {
              title: 'Productos Activos',
              value: dashboardStats.totalProducts.toLocaleString(),
              change: '+8%',
              icon: 'cube',
              color: '#10b981'
            },
            {
              title: 'Categorías',
              value: dashboardStats.totalCategories.toString(),
              change: '+2',
              icon: 'folder-open',
              color: '#8b5cf6'
            },
            {
              title: 'Valor Inventario',
              value: `$${dashboardStats.inventoryValue.toLocaleString()}`,
              change: '+15%',
              icon: 'cash',
              color: '#f59e0b'
            },
            {
              title: 'Stock Bajo',
              value: dashboardStats.lowStockProducts?.toString() || '0',
              change: 'Alerta',
              icon: 'warning',
              color: '#ef4444'
            }
          ].map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <View style={styles.statHeader}>
                <Ionicons name={stat.icon as any} size={24} color={stat.color} />
                <View style={styles.statInfo}>
                  <Text style={styles.statTitle}>{stat.title}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={[
                    styles.statChange, 
                    { color: stat.change === 'Alerta' ? '#ef4444' : '#10b981' }
                  ]}>
                    {stat.change}
                  </Text>
                </View>
              </View>
            </View>
          ))}
          
          {/* Gráfico de actividad reciente */}
          <View style={styles.activityCard}>
            <Text style={styles.activityTitle}>Actividad Reciente</Text>
            <View style={styles.activityList}>
              <Text style={styles.activityItem}>• Nuevo usuario registrado hace 2 horas</Text>
              <Text style={styles.activityItem}>• 15 productos actualizados hoy</Text>
              <Text style={styles.activityItem}>• 3 categorías creadas esta semana</Text>
              <Text style={styles.activityItem}>• Inventario valorizado: ${dashboardStats?.inventoryValue.toLocaleString()}</Text>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );

  const renderUsers = () => (
    <View style={styles.moduleContainer}>
      <Text style={styles.moduleTitle}>Gestión de Usuarios</Text>
      <Text style={styles.moduleSubtitle}>Administrar usuarios del sistema</Text>
      
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => {
          setEditingItem(null);
          resetUserForm();
          setShowUserModal(true);
        }}
      >
        <Ionicons name="add" size={20} color="white" />
        <Text style={styles.actionButtonText}>Crear Usuario</Text>
      </TouchableOpacity>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1b62fc" />
          <Text style={styles.loadingText}>Cargando usuarios...</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          {users.map((user) => (
            <View key={user.id} style={styles.listItem}>
              <View style={styles.userInfo}>
                <Text style={styles.listItemText}>{user.username}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
                <View style={styles.userMeta}>
                  <Text style={[styles.userRole, { 
                    backgroundColor: user.role === 'admin' ? '#ef4444' : 
                                   user.role === 'coordinator' ? '#f59e0b' : '#10b981',
                    color: 'white'
                  }]}>
                    {user.role.toUpperCase()}
                  </Text>
                  <Text style={styles.userStatus}>
                    {user.isActive ? 'Activo' : 'Inactivo'}
                  </Text>
                </View>
              </View>
              <View style={styles.listItemActions}>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => handleEditUser(user)}
                >
                  <Ionicons name="pencil" size={16} color="#1b62fc" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDeleteUser(user)}
                >
                  <Ionicons name="trash" size={16} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Modal de Usuario */}
      <Modal
        visible={showUserModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUserModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Editar Usuario' : 'Crear Usuario'}
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="Nombre de usuario"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={userForm.username}
              onChangeText={(text) => setUserForm(prev => ({ ...prev, username: text }))}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={userForm.email}
              onChangeText={(text) => setUserForm(prev => ({ ...prev, email: text }))}
              keyboardType="email-address"
            />
            
            <View style={styles.roleSelector}>
              <Text style={styles.inputLabel}>Rol:</Text>
              <View style={styles.roleOptions}>
                {['user', 'coordinator', 'admin'].map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleOption,
                      userForm.role === role && styles.roleOptionActive
                    ]}
                    onPress={() => setUserForm(prev => ({ ...prev, role: role as any }))}
                  >
                    <Text style={[
                      styles.roleOptionText,
                      userForm.role === role && styles.roleOptionTextActive
                    ]}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowUserModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={editingItem ? handleUpdateUser : handleCreateUser}
                disabled={loading}
              >
                <Text style={styles.modalSaveText}>
                  {loading ? 'Guardando...' : (editingItem ? 'Actualizar' : 'Crear')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );

  const renderCategories = () => (
    <View style={styles.moduleContainer}>
      <Text style={styles.moduleTitle}>Gestión de Categorías</Text>
      <Text style={styles.moduleSubtitle}>Administrar categorías de productos</Text>
      
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => {
          setEditingItem(null);
          resetCategoryForm();
          setShowCategoryModal(true);
        }}
      >
        <Ionicons name="add" size={20} color="white" />
        <Text style={styles.actionButtonText}>Crear Categoría</Text>
      </TouchableOpacity>
      
      {loading ? (
        <ActivityIndicator size="large" color="#1b62fc" />
      ) : (
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          {categories.map(category => (
            <View key={category.id} style={styles.listItem}>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemText}>{category.name}</Text>
                <Text style={styles.listItemSubtext}>{category.description}</Text>
                <View style={styles.statusContainer}>
                  <View style={[styles.statusBadge, { backgroundColor: category.isActive ? '#22c55e' : '#ef4444' }]}>
                    <Text style={styles.statusText}>
                      {category.isActive ? 'Activo' : 'Inactivo'}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.listItemActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEditCategory(category)}
                >
                  <Ionicons name="pencil" size={16} color="white" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteCategory(category)}
                >
                  <Ionicons name="trash" size={16} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Modal para crear/editar categoría */}
      <Modal
        visible={showCategoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Editar Categoría' : 'Crear Categoría'}
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="Nombre de la categoría"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={categoryForm.name}
              onChangeText={(text) => setCategoryForm(prev => ({ ...prev, name: text }))}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descripción"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={categoryForm.description}
              onChangeText={(text) => setCategoryForm(prev => ({ ...prev, description: text }))}
              multiline
              numberOfLines={3}
            />

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Categoría activa</Text>
              <Switch
                value={categoryForm.isActive}
                onValueChange={(value) => setCategoryForm(prev => ({ ...prev, isActive: value }))}
                trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: '#1b62fc' }}
                thumbColor={categoryForm.isActive ? '#ffffff' : '#f4f3f4'}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowCategoryModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={editingItem ? handleUpdateCategory : handleCreateCategory}
                disabled={loading}
              >
                <Text style={styles.modalSaveText}>
                  {loading ? 'Guardando...' : (editingItem ? 'Actualizar' : 'Crear')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );

  const renderSubcategories = () => (
    <View style={styles.moduleContainer}>
      <Text style={styles.moduleTitle}>Gestión de Subcategorías</Text>
      <Text style={styles.moduleSubtitle}>Administrar subcategorías de productos</Text>
      
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => {
          setEditingItem(null);
          resetSubcategoryForm();
          setShowSubcategoryModal(true);
        }}
      >
        <Ionicons name="add" size={20} color="white" />
        <Text style={styles.actionButtonText}>Crear Subcategoría</Text>
      </TouchableOpacity>
      
      {loading ? (
        <ActivityIndicator size="large" color="#1b62fc" />
      ) : (
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          {subcategories.map(subcategory => (
            <View key={subcategory.id} style={styles.listItem}>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemText}>{subcategory.name}</Text>
                <Text style={styles.listItemSubtext}>{subcategory.description}</Text>
                <Text style={styles.listItemSubtext}>
                  Categoría: {categories.find(cat => cat.id === subcategory.categoryId)?.name || 'N/A'}
                </Text>
                <View style={styles.statusContainer}>
                  <View style={[styles.statusBadge, { backgroundColor: subcategory.isActive ? '#22c55e' : '#ef4444' }]}>
                    <Text style={styles.statusText}>
                      {subcategory.isActive ? 'Activo' : 'Inactivo'}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.listItemActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEditSubcategory(subcategory)}
                >
                  <Ionicons name="pencil" size={16} color="white" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteSubcategory(subcategory)}
                >
                  <Ionicons name="trash" size={16} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Modal para crear/editar subcategoría */}
      <Modal
        visible={showSubcategoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSubcategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Editar Subcategoría' : 'Crear Subcategoría'}
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="Nombre de la subcategoría"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={subcategoryForm.name}
              onChangeText={(text) => setSubcategoryForm(prev => ({ ...prev, name: text }))}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descripción"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={subcategoryForm.description}
              onChangeText={(text) => setSubcategoryForm(prev => ({ ...prev, description: text }))}
              multiline
              numberOfLines={3}
            />

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Categoría padre</Text>
              <View style={styles.pickerWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="ID de categoría"
                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                  value={subcategoryForm.categoryId}
                  onChangeText={(text) => setSubcategoryForm(prev => ({ ...prev, categoryId: text }))}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Subcategoría activa</Text>
              <Switch
                value={subcategoryForm.isActive}
                onValueChange={(value: boolean) => setSubcategoryForm(prev => ({ ...prev, isActive: value }))}
                trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: '#1b62fc' }}
                thumbColor={subcategoryForm.isActive ? '#ffffff' : '#f4f3f4'}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowSubcategoryModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={editingItem ? handleUpdateSubcategory : handleCreateSubcategory}
                disabled={loading}
              >
                <Text style={styles.modalSaveText}>
                  {loading ? 'Guardando...' : (editingItem ? 'Actualizar' : 'Crear')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );

  const renderProducts = () => (
    <View style={styles.moduleContainer}>
      <Text style={styles.moduleTitle}>Gestión de Productos</Text>
      <Text style={styles.moduleSubtitle}>Administrar inventario de productos</Text>
      
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => {
          setEditingItem(null);
          resetProductForm();
          setShowProductModal(true);
        }}
      >
        <Ionicons name="add" size={20} color="white" />
        <Text style={styles.actionButtonText}>Crear Producto</Text>
      </TouchableOpacity>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1b62fc" />
          <Text style={styles.loadingText}>Cargando productos...</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          {products.map((product) => (
            <View key={product.id} style={styles.listItem}>
              <View style={styles.productInfo}>
                <Text style={styles.listItemText}>{product.name}</Text>
                <Text style={styles.userEmail}>SKU: {product.sku} | Precio: ${product.price}</Text>
                <View style={styles.userMeta}>
                  <Text style={[styles.userRole, {
                    backgroundColor: product.stock <= product.minStock ? '#ef4444' : '#10b981',
                    color: 'white'
                  }]}>
                    Stock: {product.stock}
                  </Text>
                  <Text style={styles.userStatus}>
                    {product.isActive ? 'Activo' : 'Inactivo'}
                  </Text>
                </View>
              </View>
              <View style={styles.listItemActions}>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => handleEditProduct(product)}
                >
                  <Ionicons name="pencil" size={16} color="#1b62fc" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDeleteProduct(product)}
                >
                  <Ionicons name="trash" size={16} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Modal de Producto */}
      <Modal
        visible={showProductModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowProductModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Editar Producto' : 'Crear Producto'}
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="SKU"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={productForm.sku}
              onChangeText={(text) => setProductForm(prev => ({ ...prev, sku: text }))}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Nombre del producto"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={productForm.name}
              onChangeText={(text) => setProductForm(prev => ({ ...prev, name: text }))}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Descripción"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={productForm.description}
              onChangeText={(text) => setProductForm(prev => ({ ...prev, description: text }))}
              multiline
              numberOfLines={3}
            />
            
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Precio"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={productForm.price}
                onChangeText={(text) => setProductForm(prev => ({ ...prev, price: text }))}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Stock"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={productForm.stock}
                onChangeText={(text) => setProductForm(prev => ({ ...prev, stock: text }))}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowProductModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={editingItem ? handleUpdateProduct : handleCreateProduct}
                disabled={loading}
              >
                <Text style={styles.modalSaveText}>
                  {loading ? 'Guardando...' : (editingItem ? 'Actualizar' : 'Crear')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return renderDashboard();
      case 'users':
        return renderUsers();
      case 'categories':
        return renderCategories();
      case 'subcategories':
        return renderSubcategories();
      case 'products':
        return renderProducts();
      case 'reports':
        return renderReports();
      case 'settings':
        return renderSettings();
      default:
        return (
          <View style={styles.moduleContainer}>
            <Text style={styles.moduleTitle}>Módulo en Desarrollo</Text>
            <Text style={styles.moduleSubtitle}>Esta sección estará disponible pronto</Text>
          </View>
        );
    }
  };

  const renderReports = () => (
    <View style={styles.moduleContainer}>
      <Text style={styles.moduleTitle}>Reportes del Sistema</Text>
      <Text style={styles.moduleSubtitle}>Análisis y estadísticas del inventario</Text>
      
      <View style={styles.reportsGrid}>
        <View style={styles.reportCard}>
          <Ionicons name="bar-chart" size={32} color="#1b62fc" />
          <Text style={styles.reportCardTitle}>Ventas Mensuales</Text>
          <Text style={styles.reportCardValue}>$125,430</Text>
          <Text style={styles.reportCardChange}>+12.5% vs mes anterior</Text>
        </View>
        
        <View style={styles.reportCard}>
          <Ionicons name="trending-up" size={32} color="#22c55e" />
          <Text style={styles.reportCardTitle}>Productos Más Vendidos</Text>
          <Text style={styles.reportCardValue}>247 items</Text>
          <Text style={styles.reportCardChange}>Top 10 productos</Text>
        </View>
        
        <View style={styles.reportCard}>
          <Ionicons name="warning" size={32} color="#f59e0b" />
          <Text style={styles.reportCardTitle}>Stock Bajo</Text>
          <Text style={styles.reportCardValue}>{dashboardStats?.lowStockProducts || 0} productos</Text>
          <Text style={styles.reportCardChange}>Requieren atención</Text>
        </View>
        
        <View style={styles.reportCard}>
          <Ionicons name="cash" size={32} color="#10b981" />
          <Text style={styles.reportCardTitle}>Valor Inventario</Text>
          <Text style={styles.reportCardValue}>${dashboardStats?.inventoryValue || 0}</Text>
          <Text style={styles.reportCardChange}>Total en stock</Text>
        </View>
      </View>
      
      <View style={styles.actionButtonsRow}>
        <TouchableOpacity style={styles.reportActionButton}>
          <Ionicons name="download" size={20} color="white" />
          <Text style={styles.actionButtonText}>Exportar PDF</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.reportActionButton}>
          <Ionicons name="document" size={20} color="white" />
          <Text style={styles.actionButtonText}>Exportar Excel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.moduleContainer}>
      <Text style={styles.moduleTitle}>Configuración del Sistema</Text>
      <Text style={styles.moduleSubtitle}>Ajustes generales de la aplicación</Text>
      
      <View style={styles.settingsGroup}>
        <Text style={styles.settingsGroupTitle}>General</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingItemInfo}>
            <Text style={styles.settingItemTitle}>Nombre de la Empresa</Text>
            <Text style={styles.settingItemSubtitle}>Configurar información de la empresa</Text>
          </View>
          <TouchableOpacity style={styles.settingButton}>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingItemInfo}>
            <Text style={styles.settingItemTitle}>Configuración de Inventario</Text>
            <Text style={styles.settingItemSubtitle}>Límites de stock mínimo y máximo</Text>
          </View>
          <TouchableOpacity style={styles.settingButton}>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingItemInfo}>
            <Text style={styles.settingItemTitle}>Notificaciones</Text>
            <Text style={styles.settingItemSubtitle}>Alertas de stock bajo y actualizaciones</Text>
          </View>
          <Switch
            value={true}
            onValueChange={() => {}}
            trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: '#1b62fc' }}
            thumbColor="#ffffff"
          />
        </View>
      </View>
      
      <View style={styles.settingsGroup}>
        <Text style={styles.settingsGroupTitle}>Seguridad</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingItemInfo}>
            <Text style={styles.settingItemTitle}>Cambiar Contraseña</Text>
            <Text style={styles.settingItemSubtitle}>Actualizar credenciales de acceso</Text>
          </View>
          <TouchableOpacity style={styles.settingButton}>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingItemInfo}>
            <Text style={styles.settingItemTitle}>Sesiones Activas</Text>
            <Text style={styles.settingItemSubtitle}>Ver y gestionar sesiones abiertas</Text>
          </View>
          <TouchableOpacity style={styles.settingButton}>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.settingsGroup}>
        <Text style={styles.settingsGroupTitle}>Sistema</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingItemInfo}>
            <Text style={styles.settingItemTitle}>Respaldo de Datos</Text>
            <Text style={styles.settingItemSubtitle}>Crear copia de seguridad del sistema</Text>
          </View>
          <TouchableOpacity style={[styles.settingButton, styles.backupButton]}>
            <Ionicons name="cloud-upload" size={20} color="white" />
            <Text style={styles.actionButtonText}>Respaldar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Fondo Animado - Temporalmente comentado */}
      {/* <AnimatedBackground /> */}
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sistema Inventario</Text>
        <View style={styles.headerActions}>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>ADMINISTRADOR</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out" size={20} color="white" />
            <Text style={styles.logoutButtonText}>Salir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainContent}>
        {/* Sidebar */}
        <View style={styles.sidebar}>
          <ScrollView style={styles.sidebarScroll}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuItem,
                  activeModule === item.id && styles.menuItemActive
                ]}
                onPress={() => setActiveModule(item.id)}
              >
                <Ionicons 
                  name={item.icon as any} 
                  size={20} 
                  color={activeModule === item.id ? '#1b62fc' : 'white'} 
                />
                <View style={styles.menuItemText}>
                  <Text style={[
                    styles.menuItemTitle,
                    activeModule === item.id && styles.menuItemTitleActive
                  ]}>
                    {item.title}
                  </Text>
                  <Text style={styles.menuItemDescription}>
                    {item.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Content Area */}
        <View style={styles.contentArea}>
          {renderModule()}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  roleBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleBadgeText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: width * 0.25,
    minWidth: 250,
    maxWidth: 300,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.1)',
  },
  sidebarScroll: {
    flex: 1,
    padding: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  menuItemActive: {
    backgroundColor: 'rgba(27, 98, 252, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(27, 98, 252, 0.3)',
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  menuItemTitleActive: {
    color: '#1b62fc',
    fontWeight: '600',
  },
  menuItemDescription: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
  },
  contentArea: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  moduleContainer: {
    flex: 1,
    padding: 24,
  },
  moduleTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  moduleSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 32,
  },
  statsContainer: {
    flex: 1,
  },
  statCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statInfo: {
    flex: 1,
  },
  statTitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginBottom: 4,
  },
  statValue: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statChange: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1b62fc',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 24,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  listItemText: {
    color: 'white',
    fontSize: 16,
    flex: 1,
  },
  listItemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    backgroundColor: 'rgba(27, 98, 252, 0.2)',
    padding: 8,
    borderRadius: 6,
  },
  deleteButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    padding: 8,
    borderRadius: 6,
  },
  
  // Loading styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    marginTop: 16,
  },
  
  // Activity styles
  activityCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  activityTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  activityList: {
    gap: 8,
  },
  activityItem: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    lineHeight: 20,
  },
  
  // User styles
  userInfo: {
    flex: 1,
  },
  userEmail: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    marginTop: 2,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  userRole: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  userStatus: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 11,
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: 'white',
    fontSize: 16,
    marginBottom: 16,
  },
  inputLabel: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  roleSelector: {
    marginBottom: 20,
  },
  roleOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  roleOption: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  roleOptionActive: {
    backgroundColor: '#1b62fc',
    borderColor: '#1b62fc',
  },
  roleOptionText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '500',
  },
  roleOptionTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: '500',
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: '#1b62fc',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSaveText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Estilos para productos
  productInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  
  halfInput: {
    flex: 0.48,
  },
  
  // Estilos adicionales para categorías
  listItemContent: {
    flex: 1,
  },
  
  listItemSubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    marginTop: 4,
  },
  
  statusContainer: {
    marginTop: 8,
  },
  
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  
  modalContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  
  switchLabel: {
    color: 'white',
    fontSize: 16,
  },
  
  // Estilos para picker
  pickerContainer: {
    marginBottom: 16,
  },
  
  pickerLabel: {
    color: 'white',
    fontSize: 16,
    marginBottom: 8,
  },
  
  pickerWrapper: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  
  // Estilos para reportes
  reportsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  
  reportCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  
  reportCardTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  
  reportCardValue: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  
  reportCardChange: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    marginTop: 2,
    textAlign: 'center',
  },
  
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  
  reportActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1b62fc',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  
  // Estilos para configuración
  settingsGroup: {
    marginBottom: 24,
  },
  
  settingsGroupTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  
  settingItemInfo: {
    flex: 1,
    marginRight: 16,
  },
  
  settingItemTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  
  settingItemSubtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  
  settingButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
    padding: 8,
  },
  
  backupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#22c55e',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});

export default FunctionalAdminDashboard;
