// Storage service que funciona tanto en web como en móvil
class StorageService {
    private isWeb = typeof window !== 'undefined';

    async getItem(key: string): Promise<string | null> {
        try {
            if (this.isWeb) {
                return localStorage.getItem(key);
            } else {
                const AsyncStorage = await import('@react-native-async-storage/async-storage');
                return await AsyncStorage.default.getItem(key);
            }
        } catch (error) {
            console.error('Error getting item from storage:', error);
            return null;
        }
    }

    async setItem(key: string, value: string): Promise<void> {
        try {
            if (this.isWeb) {
                localStorage.setItem(key, value);
            } else {
                const AsyncStorage = await import('@react-native-async-storage/async-storage');
                await AsyncStorage.default.setItem(key, value);
            }
        } catch (error) {
            console.error('Error setting item to storage:', error);
        }
    }

    async removeItem(key: string): Promise<void> {
        try {
            if (this.isWeb) {
                localStorage.removeItem(key);
            } else {
                const AsyncStorage = await import('@react-native-async-storage/async-storage');
                await AsyncStorage.default.removeItem(key);
            }
        } catch (error) {
            console.error('Error removing item from storage:', error);
        }
    }

    async multiRemove(keys: string[]): Promise<void> {
        try {
            if (this.isWeb) {
                keys.forEach(key => localStorage.removeItem(key));
            } else {
                const AsyncStorage = await import('@react-native-async-storage/async-storage');
                await AsyncStorage.default.multiRemove(keys);
            }
        } catch (error) {
            console.error('Error removing multiple items from storage:', error);
        }
    }
}

export const storageService = new StorageService();
export default storageService;
