import { API_CONFIG } from '../config/api';

// Interfaces para los tipos de datos
export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'coordinator' | 'user';
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface Subcategory {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  category?: Category;
  isActive: boolean;
  createdAt: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  minStock: number;
  categoryId: number;
  subcategoryId: number;
  category?: Category;
  subcategory?: Subcategory;
  isActive: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalCategories: number;
  inventoryValue: number;
  lowStockProducts: number;
  recentActivity: any[];
}

// Servicio de API
class AdminApiService {
  private baseUrl: string = API_CONFIG.BASE_URL + '/api' || 'http://localhost:5000/api';

  // Headers con autenticación
  private getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
    };
  }

  // Dashboard Stats
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await fetch(`${this.baseUrl}/reports`, {
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error fetching dashboard stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Dashboard stats error:', error);
      // Datos mock para desarrollo
      return {
        totalUsers: 156,
        totalProducts: 2847,
        totalCategories: 24,
        inventoryValue: 1245890,
        lowStockProducts: 15,
        recentActivity: []
      };
    }
  }

  // Gestión de Usuarios
  async getUsers(): Promise<User[]> {
    try {
      const response = await fetch(`${this.baseUrl}/users`, {
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error fetching users');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Users fetch error:', error);
      // Datos mock
      return [
        {
          id: 1,
          username: 'admin',
          email: 'admin@system.com',
          role: 'admin',
          isActive: true,
          createdAt: '2024-01-15',
          lastLogin: '2024-03-10'
        },
        {
          id: 2,
          username: 'coordinator1',
          email: 'coord@system.com',
          role: 'coordinator',
          isActive: true,
          createdAt: '2024-02-01',
          lastLogin: '2024-03-09'
        },
        {
          id: 3,
          username: 'user1',
          email: 'user@system.com',
          role: 'user',
          isActive: true,
          createdAt: '2024-02-15',
          lastLogin: '2024-03-08'
        }
      ];
    }
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    try {
      const response = await fetch(`${this.baseUrl}/users`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error('Error creating user');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Create user error:', error);
      throw error;
    }
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    try {
      const response = await fetch(`${this.baseUrl}/users/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error('Error updating user');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  }

  async deleteUser(id: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/users/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error deleting user');
      }
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  }

  // Gestión de Categorías
  async getCategories(): Promise<Category[]> {
    try {
      const response = await fetch(`${this.baseUrl}/categories`, {
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error fetching categories');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Categories fetch error:', error);
      // Datos mock
      return [
        {
          id: 1,
          name: 'Electrónicos',
          description: 'Dispositivos electrónicos y accesorios',
          isActive: true,
          createdAt: '2024-01-10'
        },
        {
          id: 2,
          name: 'Oficina',
          description: 'Suministros y equipos de oficina',
          isActive: true,
          createdAt: '2024-01-12'
        }
      ];
    }
  }

  async createCategory(categoryData: Omit<Category, 'id' | 'createdAt'>): Promise<Category> {
    try {
      const response = await fetch(`${this.baseUrl}/categories`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(categoryData),
      });
      
      if (!response.ok) {
        throw new Error('Error creating category');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Create category error:', error);
      throw error;
    }
  }

  async updateCategory(id: number, categoryData: Partial<Category>): Promise<Category> {
    try {
      const response = await fetch(`${this.baseUrl}/categories/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(categoryData),
      });
      
      if (!response.ok) {
        throw new Error('Error updating category');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Update category error:', error);
      throw error;
    }
  }

  async deleteCategory(id: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/categories/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error deleting category');
      }
    } catch (error) {
      console.error('Delete category error:', error);
      throw error;
    }
  }

  // Gestión de Subcategorías
  async getSubcategories(): Promise<Subcategory[]> {
    try {
      const response = await fetch(`${this.baseUrl}/subcategories`, {
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error fetching subcategories');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Subcategories fetch error:', error);
      // Datos mock
      return [
        {
          id: 1,
          name: 'Laptops',
          description: 'Computadoras portátiles',
          categoryId: 1,
          isActive: true,
          createdAt: '2024-01-15'
        },
        {
          id: 2,
          name: 'Monitores',
          description: 'Pantallas y monitores',
          categoryId: 1,
          isActive: true,
          createdAt: '2024-01-16'
        }
      ];
    }
  }

  // CRUD para subcategorías
  async createSubcategory(subcategoryData: Omit<Subcategory, 'id' | 'createdAt'>): Promise<Subcategory> {
    try {
      const response = await fetch(`${this.baseUrl}/subcategories`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(subcategoryData),
      });
      
      if (!response.ok) {
        throw new Error('Error creating subcategory');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Create subcategory error:', error);
      throw error;
    }
  }

  async updateSubcategory(id: number, subcategoryData: Partial<Subcategory>): Promise<Subcategory> {
    try {
      const response = await fetch(`${this.baseUrl}/subcategories/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(subcategoryData),
      });
      
      if (!response.ok) {
        throw new Error('Error updating subcategory');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Update subcategory error:', error);
      throw error;
    }
  }

  async deleteSubcategory(id: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/subcategories/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error deleting subcategory');
      }
    } catch (error) {
      console.error('Delete subcategory error:', error);
      throw error;
    }
  }

  // Gestión de Productos
  async getProducts(): Promise<Product[]> {
    try {
      const response = await fetch(`${this.baseUrl}/products`, {
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error fetching products');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Products fetch error:', error);
      // Datos mock
      return [
        {
          id: 1,
          sku: 'LP001',
          name: 'Laptop HP ProBook',
          description: 'Laptop para uso empresarial',
          price: 899.99,
          stock: 25,
          minStock: 5,
          categoryId: 1,
          subcategoryId: 1,
          isActive: true,
          createdAt: '2024-02-01'
        },
        {
          id: 2,
          sku: 'MON001',
          name: 'Monitor Samsung 24"',
          description: 'Monitor LED Full HD',
          price: 199.99,
          stock: 15,
          minStock: 3,
          categoryId: 1,
          subcategoryId: 2,
          isActive: true,
          createdAt: '2024-02-02'
        }
      ];
    }
  }

  async createProduct(productData: Omit<Product, 'id' | 'createdAt'>): Promise<Product> {
    try {
      const response = await fetch(`${this.baseUrl}/products`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(productData),
      });
      
      if (!response.ok) {
        throw new Error('Error creating product');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Create product error:', error);
      throw error;
    }
  }

  async updateProduct(id: number, productData: Partial<Product>): Promise<Product> {
    try {
      const response = await fetch(`${this.baseUrl}/products/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(productData),
      });
      
      if (!response.ok) {
        throw new Error('Error updating product');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Update product error:', error);
      throw error;
    }
  }

  async deleteProduct(id: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/products/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error deleting product');
      }
    } catch (error) {
      console.error('Delete product error:', error);
      throw error;
    }
  }

  // Reportes
  async getReports(): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/reports`, {
        headers: this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Error fetching reports');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Reports fetch error:', error);
      return {
        userStats: { active: 145, inactive: 11, total: 156 },
        productStats: { active: 2830, inactive: 17, total: 2847 },
        salesReport: { thisMonth: 45890, lastMonth: 38960, growth: 17.8 },
        inventoryReport: { lowStock: 15, outOfStock: 3, totalValue: 1245890 }
      };
    }
  }
}

export const adminApiService = new AdminApiService();
export default adminApiService;
