import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

class StorageService {
    private isWeb = Platform.OS === 'web';

    async getItem(key: string): Promise<string | null> {
        try {
            if (this.isWeb && typeof window !== 'undefined' && window.localStorage) {
                return localStorage.getItem(key);
            } else {
                return await AsyncStorage.getItem(key);
            }
        } catch (error) {
            console.error('Error getting item from storage:', error);
            return null;
        }
    }

    async setItem(key: string, value: string): Promise<void> {
        try {
            if (this.isWeb && typeof window !== 'undefined' && window.localStorage) {
                localStorage.setItem(key, value);
            } else {
                await AsyncStorage.setItem(key, value);
            }
        } catch (error) {
            console.error('Error setting item to storage:', error);
        }
    }

    async removeItem(key: string): Promise<void> {
        try {
            if (this.isWeb && typeof window !== 'undefined' && window.localStorage) {
                localStorage.removeItem(key);
            } else {
                await AsyncStorage.removeItem(key);
            }
        } catch (error) {
            console.error('Error removing item from storage:', error);
        }
    }

    async multiRemove(keys: string[]): Promise<void> {
        try {
            if (this.isWeb && typeof window !== 'undefined' && window.localStorage) {
                keys.forEach(key => localStorage.removeItem(key));
            } else {
                await AsyncStorage.multiRemove(keys);
            }
        } catch (error) {
            console.error('Error removing multiple items from storage:', error);
        }
    }
}

const storageService = new StorageService();
export { storageService };
export default storageService;
