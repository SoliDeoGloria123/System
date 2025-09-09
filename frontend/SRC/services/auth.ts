import storageService from './storage-simple';
import { apiService } from './api';
import { LoginCredentials, LoginResponse, User, ChangePasswordData, ApiResponse } from "../types";

class AuthService {
    private readonly TOKEN_KEY = 'token';
    private readonly USER_KEY = 'user';

    // Autentica el usuario y guarda los datos en el almacenamiento local
    async login(credentials: LoginCredentials): Promise<LoginResponse> {
        try {
            const response = await apiService.post<LoginResponse['data']>('/auth/login', credentials);
            
            // Verificar respuesta
            if (response.success && response.data) {
                await storageService.setItem(this.TOKEN_KEY, response.data.token);
                await storageService.setItem(this.USER_KEY, JSON.stringify(response.data.user));

                return {
                    success: true,
                    message: response.message || 'Login exitoso',
                    data: response.data
                };
            } else {
                throw new Error(response.message || 'Error en la autenticación');
            }
        } catch (error: any) {
            throw {
                success: false,
                message: error.message || 'Error en la conexión',
                data: null
            };
        }
    }

    // Función de logout
    async logout(): Promise<void> {
        try {
            await apiService.post('/auth/logout', {});
        } catch (error) {
            console.warn('Error en logout del servidor:', error);
        } finally {
            await storageService.multiRemove([this.TOKEN_KEY, this.USER_KEY]);
        }
    }

    // Obtener token almacenado
    async getToken(): Promise<string | null> {
        try {
            return await storageService.getItem(this.TOKEN_KEY);
        } catch (error) {
            console.warn('Error obteniendo el token:', error);
            return null;
        }
    }

    // Obtener usuario almacenado
    async getUser(): Promise<User | null> {        try {
            const userString = await storageService.getItem(this.USER_KEY);
            return userString ? JSON.parse(userString) : null;
        } catch (error) {
            console.warn('Error obteniendo el usuario:', error);
            return null;
        }
    }

    // Verificar si el usuario está autenticado
    async isAuthenticated(): Promise<boolean> {
        const token = await this.getToken();
        const user = await this.getUser();
        return !!(token && user);
    }

    // Obtener información del usuario actual del servidor
    async getCurrentUser(): Promise<User> {
        try {
            const response = await apiService.get<User>('/auth/me');
            if (response.success && response.data) {
                await storageService.setItem(this.USER_KEY, JSON.stringify(response.data));
                return response.data;
            } else {
                throw new Error(response.message || 'Error al obtener el usuario');
            }
        } catch (error: any) {
            throw new Error(error.message || 'Error en la conexión');
        }
    }

    // Cambiar contraseña
    async changePassword(data: ChangePasswordData): Promise<ApiResponse> {
        try {
            const response = await apiService.put<ApiResponse>('/auth/change-password', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Error cambiando la contraseña');
        }
    }

    // Verificar token en el servidor
    async verifyToken(): Promise<boolean> {
        try {
            const response = await apiService.get('/auth/verify');
            return response.success;
        } catch (error) {
            return false;
        }
    }

    // Limpiar datos de autenticación
    async clearAuthData(): Promise<void> {
        await storageService.multiRemove([this.TOKEN_KEY, this.USER_KEY]);
    }

    // Verificar si el usuario tiene un rol específico
    async hasRole(role: 'admin' | 'coordinador'): Promise<boolean> {
        const user = await this.getUser();
        return user?.role === role;
    }    // Verificar si el usuario puede eliminar
    async canDelete(): Promise<boolean> {
        return this.hasRole('admin');
    }

    // Verificar si el usuario puede editar
    async canEdit(): Promise<boolean> {
        const user = await this.getUser();
        return user?.role === 'admin' || user?.role === 'coordinador';
    }
}

// Exportar instancia del servicio
// Exportar instancia del servicio
export const authService = new AuthService();
export default authService;