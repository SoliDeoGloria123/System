import React, { createContext, useContext, useState, ReactNode } from 'react';

interface SimpleAuthContextType {
    user: any;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: any) => Promise<any>;
    logout: () => Promise<void>;
}

const SimpleAuthContext = createContext<SimpleAuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(SimpleAuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const login = async (credentials: any) => {
        console.log('Login attempt:', credentials);
        setIsLoading(true);
        
        try {
            // Conectar con el backend real
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials),
            });

            const result = await response.json();
            
            if (result.success && result.data) {
                setUser(result.data.user);
                // Guardar token para futuras peticiones
                localStorage.setItem('token', result.data.token);
                return { success: true, message: 'Login exitoso', user: result.data.user };
            } else {
                throw new Error(result.message || 'Error en el login');
            }
        } catch (error) {
            console.error('Error en login:', error);
            return { success: false, message: error.message || 'Error de conexión' };
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setUser(null);
        localStorage.removeItem('token');
    };

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
    };

    return (
        <SimpleAuthContext.Provider value={value}>
            {children}
        </SimpleAuthContext.Provider>
    );
};
