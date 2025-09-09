import { Platform } from 'react-native';

// Configuración de URLs del API
const getApiBaseUrl = () => {
  // Para desarrollo local
  if (__DEV__) {
    if (Platform.OS === 'android') {
      // Para emulador Android con Expo, usa la IP de red local
      return 'http://172.16.101.193:5000';
    } else if (Platform.OS === 'ios') {
      // Para simulador iOS, localhost funciona
      return 'http://localhost:5000';
    } else {
      // Para web
      return 'http://localhost:5000';
    }
  }
  
  // Para producción, usar la URL real del servidor
  return 'https://tu-servidor-produccion.com';
};

export const API_CONFIG = {
  BASE_URL: getApiBaseUrl(),
  ENDPOINTS: {
    LOGIN: '/api/auth/login',
    USERS: '/api/users',
    CATEGORIES: '/api/categories',
    SUBCATEGORIES: '/api/subcategories',
    PRODUCTS: '/api/products',
    REPORTS: '/api/reports',
    SETTINGS: '/api/settings'
  }
};

export default API_CONFIG;
