//este archivo define todaos los tipos  y interfaces usados en el frontend

//Interfaz de usuario
export interface User {
    _id: string;
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'admin' | 'coordinador';
    phone?: string;
    isActive: boolean;
    lastLogin?: Date;
    createdAt: string;
    updatedAt: string;
    fullName?: string;
};
//define los datos de inicio de session
export interface LoginCredentials {
    username: string;
    password: string;
};

//define la estructura de respuesta del enpoint de login
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
    expiresIn: number; //segundos
  };
};

//Define la estrcutura de datos de una catgeoria de productos
export interface Category {
    _id: string;
    name: string;
    description?: string;
    slug: string;
    isActive: boolean;
    icon?: string; //url del icono
    color?: string; //color asociado
    sortOrder: number; //orden de aparicion
    createdBy: string;
    updatedBy: string;
    createdAt: string;
    updatedAt: string;
    subcategoriesCount?: number; // número de subcategorías
    productsCount?: number; // número de productos
};
//interfaz de subcategoria
export interface Subcategory {
    _id: string;
     name: string;
    description?: string;
    slug: string;
    category: Category | string; //referencia a la categoria padre
    isActive: boolean;
    icon?: string; //url del icono
    color?: string; //color asociado
    sortOrder: number; //orden de aparicion
    createdBy: string;
    updatedBy: string;
    createdAt: string;
    updatedAt: string;
    subcategoriesCount?: number; // número de subcategorías
    productsCount?: number; // número de productos
};
//interfaz de producto
export interface ProductImage {
     url: string;
     alt?: string;
     isPrimary?: boolean;
};
export interface ProductStock {
    Quantity: number;
    minStock: number;
    trackStock: boolean;
};
export interface ProductDimensions {
    weight?: number; //kg
    length?: number; //cm
    width?: number; //cm
    height?: number; //cm
};

export interface Product {
    _id: string;
     name: string;
    description?: string;
    showDescription?: boolean;
    slug: string;
    sku: string;
    category: Category | string 
    subcategory?: Subcategory | string; 
    price: number; 
    comparePrice?: number; 
    cost?: number;
    stock: ProductStock;
    dimensions?: ProductDimensions;
    images: ProductImage[];
    tags: string[];
    isActive: boolean;
    isFeatured: boolean;
    isDigital: boolean;
    sortOrder: number; 
    seoTitle?: string;
    seoDescription?: string;
    createdBy: string;
    updatedBy: string;
    createdAt: string;
    updatedAt: string;
    profitMargin?: number; 
    isLowStock?: boolean; 
    isOutOfStock?: boolean; 
    primaryImage?: string; 
};
export interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
   pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
   };
    errors?: string[];
};
export interface createUserData {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'admin' | 'coordinador';
    phone?: string;
    isActive?: boolean;
};
export interface UpdateUserData {
    username?: string;
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    role?: 'admin' | 'coordinador';
    phone?: string;
    isActive?: boolean;
};
export interface CreateCategoryData {
    name: string;
    description?: string;
    icon?: string; //url del icono
    color?: string; //color asociado
    sortOrder?: number; //orden de aparicion
    isActive?: boolean;   
};
export interface UpdateCategoryData {
    name?: string;
    description?: string;
    icon?: string; //url del icono
    color?: string; //color asociado
    sortOrder?: number; //orden de aparicion
    isActive?: boolean;   
};
export interface CreateSubcategoryData {
    name: string;
    description?: string;
    category: string; //id de la categoria padre
    icon?: string; //url del icono
    color?: string; //color asociado
    sortOrder?: number; //orden de aparicion
    isActive?: boolean;   
};
export interface UpdateSubcategoryData {
    name?: string;
    description?: string;
    category?: string; //id de la categoria padre
    icon?: string; //url del icono
    color?: string; //color asociado
    sortOrder?: number; //orden de aparicion
    isActive?: boolean;   
};
export interface CreateProductData {
    name: string;
    description?: string;
    showDescription?: boolean;
    sku: string;
    category: string; //id de la categoria
    subcategory: string; //id de la subcategoria
    price: number; 
    comparePrice?: number; 
    cost?: number;
    stock?: ProductStock;
    dimensions?: ProductDimensions;
    images?: ProductImage[];
    tags?: string[];
    isActive?: boolean;
    isFeatured?: boolean;
    isDigital?: boolean;
    sortOrder?: number; 
    seoTitle?: string;
    seoDescription?: string;
};
export interface UpdateProductData {
    name?: string;
    description?: string;
    showDescription?: boolean;
    sku?: string;
    category?: string; //id de la categoria
    subcategory?: string; //id de la subcategoria
    price?: number;
    comparePrice?: number;
    cost?: number;
    stock?: ProductStock;
    dimensions?: ProductDimensions;
    images?: ProductImage[];
    tags?: string[];
    isActive?: boolean;
    isFeatured?: boolean;
    isDigital?: boolean;
    sortOrder?: number;
    seoTitle?: string;
    seoDescription?: string;
};
export interface ChangePasswordData {
    currentPassword: string;
    newPassword: string;
};
export interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    isAuthenticated: () => boolean;
    hasRole: (role: 'admin' | 'coordinador') => boolean;
    canDelete: () => boolean;
    canEdit: () => boolean;
};

//Tips para navegacion
export type RootStackParamList = {
    Login: undefined;
    Main: undefined;
};
export type MainTabParamList = {
    Users: undefined;
    Categories: undefined;
    Products: undefined;
    Profile: undefined;
};
export type UsersStackParamList = {
    UserList: undefined;
    UserDetail: { userId: string };
    UserForm: { userId?: string }; //userId es opcional para crear o editar
};
export type CategoriesStackParamList = {
    CategoryList: undefined;
    CategoryDetail: { categoryId: string };
    CategoryForm: { categoryId?: string }; //categoryId es opcional para crear o editar
};
export type SubcategoriesStackParamList = {
    SubcategoryList: undefined;
    SubcategoryDetail: { subcategoryId: string };
    SubcategoryForm: { subcategoryId?: string }; //subcategoryId es opcional para crear o editar
};
export type ProductsStackParamList = {
    ProductList: undefined;
    ProductDetail: { productId: string };
    ProductForm: { productId?: string }; //productId es opcional para crear o editar
};
