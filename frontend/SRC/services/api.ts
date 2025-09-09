import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import storageService from './storage-simple';
import { Platform } from 'react-native';

// Configuración de URL basada en la plataforma
const getApiBaseUrl = () => {
    if (Platform.OS === 'android') {
        // Para emulador Android con Expo, usa la IP de red local
        return 'http://172.16.101.193:5000/api';
    } else if (Platform.OS === 'ios') {
        return 'http://localhost:5000/api';
    } else {
        return 'http://localhost:5000/api';
    }
};

interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    errors?: string[];
    status?: number;
}

class ApiService {
    private instance: AxiosInstance;
    private baseURL: string = getApiBaseUrl(); // URL dinámica según la plataforma

    constructor() {
        this.instance = axios.create({
            baseURL: this.baseURL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
        this.setupInterceptors();
    }

    private setupInterceptors() {
        this.instance.interceptors.request.use(
            async (config) => {
                if (__DEV__) {
                    console.log('Debug - enviando peticion a:', (config.baseURL || '')  + (config.url || ''));
                    console.log('Debug - con datos:', config.data);
                }                try{
                    const token = await storageService.getItem('token');
                    if (token && config.headers) {
                        config.headers.Authorization = `Bearer ${token}`;
                    }
                } catch (error) {
                    if (__DEV__) {
                        console.log('Error obteniendo token:', error);
                    }
                }
                return config;
            },
            (error) => {
                if (__DEV__) {
                    console.log('Error en la interaccion request:', error);
                }
                return Promise.reject(error);
            }
        );
        this.instance.interceptors.response.use(
            (response: AxiosResponse) => {
                if (__DEV__) {
                    console.log('Debug - respuesta de la API:', response.status, response.data);
                }
                return response;
            },
            async (error) => {
                if (__DEV__) {
                    console.log('Error en la interaccion response:', error.response?.status, error.response?.data || error.message);
                }                if (error.response?.status === 401) {
                    await storageService.multiRemove(['token', 'user']);
                }
                return Promise.reject(error);
            }
        );
    }

    //Metodo generico para peticones Get
    async get<T>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        try {
            const response = await this.instance.get<ApiResponse<T>>(endpoint, config);
            return response.data;
        } catch (error: any) {
            throw this.handleError(error);
        }
    }

    async post<T>(endpoint: string, data: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        try {
            const response = await this.instance.post<ApiResponse<T>>(endpoint, data, config);
            return response.data;
        } catch (error: any) {
            throw this.handleError(error);
        }
    }

    async put<T>(endpoint: string, data: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        try {
            const response = await this.instance.put<ApiResponse<T>>(endpoint, data, config);
            return response.data;
        } catch (error: any) {
            throw this.handleError(error);
        }
    }

    async delete<T>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        try {
            const response = await this.instance.delete<ApiResponse<T>>(endpoint, config);
            return response.data;
        } catch (error: any) {
            throw this.handleError(error);
        }
    }

    async patch<T>(endpoint: string, data: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        try {
            const response = await this.instance.patch<ApiResponse<T>>(endpoint, data, config);
            return response.data;
        } catch (error: any) {
            throw this.handleError(error);
        }
    }
//manejode errores

private handleError(error: any) {
let errorInfo;
if (error.response) {
    const { status, data } = error.response;
    errorInfo ={
        success: false,
        message: data.message || `Error ${status}`,
        errors: data.errors || [],
        status,
    };
} else if (error.request) {
    errorInfo = {
        success: false,
        message: 'Sin conexion al servidor. verifica tu conexion a internet',
        errors: ['NETWORK_ERROR'],
    };
}else {
    errorInfo = {
        success: false,
        message: error.message || 'Error desconocido',
        errors: ['UNKNOWN_ERROR']
    };
}
//Crear un error personalizado con laiinformacion recolectada
const customError = new Error(errorInfo.message);
(customError as any).success = errorInfo.success;
(customError as any).errors = errorInfo.errors;
(customError as any).status = errorInfo.status;
throw customError;
}
//MMetodo para cambiar la base de url
setInstance(url: string) {
    this.baseURL = url;
    this.instance.defaults.baseURL = url;
}

//metodo para ontener la instancia de axios
getInstance(): AxiosInstance {
    return this.instance;
}
}
export const apiService = new ApiService();
export default apiService;