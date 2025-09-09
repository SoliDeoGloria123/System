import React, { createContext, useContext, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SimpleAuthContextType {
    user: any;
    isAuthenticated: boolean;
    loading: boolean;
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
            console.log('Fetching:', 'http://localhost:5000/api/auth/login');
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials),
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Login result:', result);
            
            if (result.success && result.data) {
                setUser(result.data.user);
                // Usar AsyncStorage en lugar de localStorage
                await AsyncStorage.setItem('token', result.data.token);
                await AsyncStorage.setItem('userData', JSON.stringify(result.data.user));
                return { success: true, message: 'Login exitoso', user: result.data.user };
            } else {
                throw new Error(result.message || 'Error en el login');
            }
        } catch (error: any) {
            console.error('Login error:', error);
            throw error; // Re-throw para que el componente lo maneje
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setUser(null);
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('userData');
    };

    const value: SimpleAuthContextType = {
        user,
        isAuthenticated: !!user,
        loading: isLoading,
        login,
        logout,
    };

    return (
        <SimpleAuthContext.Provider value={value}>
            {children}
        </SimpleAuthContext.Provider>
    );
};
