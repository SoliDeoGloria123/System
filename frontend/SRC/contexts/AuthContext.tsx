//Conteto Global de autenticacion 

//importar dependencais
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '../services/auth'; //Servicio de autenticacion
import { User, LoginCredentials, LoginResponse } from '../types'; //tipos TypeScript

//Interfaz de contexto
interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    //funcion de auntenticacin
    login: (credentials: LoginCredentials) => Promise<LoginResponse>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
    //verificar permiso
    canDelete: () => boolean;
    canEdit: () => boolean;
    hasRole: (role: 'admin' | 'coordinador') => boolean;

}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
interface AuthProviderProps {
    children: ReactNode;
}
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    console.log('AuthProvider montado:', { user, isLoading });
    
    useEffect(() => {
        checkAuthStatus().finally(() => setIsLoading(false));
    }, []);

    const checkAuthStatus = async () => {
        try {
            setIsLoading(true);
            const isAuth = await authService.isAuthenticated();
            if (isAuth) {
                const isValidToken = await authService.verifyToken();
                if (isValidToken) {
                    const userData = await authService.getCurrentUser();
                    setUser(userData);
                } else {
                    await authService.clearAuthData();
                    setUser(null);
                }
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error('Error verificaion autenticacion', error);
            await authService.clearAuthData();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };    //proceso de inicio de sesion login
    const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
        try {
            setIsLoading(true);

            const response = await authService.login(credentials);
            if (response.success && response.data) {
                setUser(response.data.user);
            }
            return response;
        } catch (error) {
            console.error('Error en login', error);
            setUser(null);
            return { 
                success: false, 
                message: 'Error en login',
                data: null as any
            };
        } finally {
            setIsLoading(false);
        }
    };
    
    //cierre de sesion usuario
    const logout = async (): Promise<void> => {
        try {
            setIsLoading(true);
            await authService.logout();
            setUser(null);
        } catch (error) {
            console.warn('Error en logout', error);
        } finally {
            setIsLoading(false);
        }
    };
    
    // refresca los datos de usuario actual sin haver login de nuevo
    const refreshUser = async (): Promise<void> => {
        try {
            if (user) {
                const userData = await authService.getCurrentUser();
                setUser(userData);
            }
        } catch (error) {
            console.warn('Error al refrescar datos de usuario', error);
            await logout();
        }
    };

    //Permisos de eliminar admin
    const canDelete = (): boolean => {
        return user?.role === 'admin';
    };
    
    //permisos de edicion
    const canEdit = (): boolean => {
        return user?.role === 'admin' || user?.role === 'coordinador';
    };
    
    //verificar rol espesifico
    const hasRole = (role: 'admin' | 'coordinador'): boolean => {
        return user?.role === role;
    };

    const isAuthenticated = !!user;

    //Datos de las funciones que estaran en app
    const value: AuthContextType = {
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refresh: refreshUser,
        canDelete,
        canEdit,
        hasRole
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export { AuthContext };
export default AuthProvider;
