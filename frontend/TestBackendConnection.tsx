import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

const TestBackendConnection: React.FC = () => {
    const [result, setResult] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const testConnection = async () => {
        setLoading(true);
        setResult('Testing connection...');
        
        try {
            console.log('Testing backend connection...');
            
            // Test 1: Basic server info
            const infoResponse = await fetch('http://localhost:5000/', {
                method: 'GET',
            });
            
            console.log('Info response status:', infoResponse.status);
            
            if (infoResponse.ok) {
                setResult(prev => prev + '\n✅ Backend server is running');
            } else {
                throw new Error(`Server not responding: ${infoResponse.status}`);
            }
            
            // Test 2: API endpoint
            const apiResponse = await fetch('http://localhost:5000/api', {
                method: 'GET',
            });
            
            console.log('API response status:', apiResponse.status);
            
            if (apiResponse.ok) {
                setResult(prev => prev + '\n✅ API endpoints accessible');
            }
            
            // Test 3: Login endpoint with test data
            const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: 'admin',
                    password: 'admin123'
                }),
            });
            
            console.log('Login response status:', loginResponse.status);
            console.log('Login response headers:', loginResponse.headers);
            
            const loginData = await loginResponse.json();
            console.log('Login response data:', loginData);
            
            if (loginResponse.ok && loginData.success) {
                setResult(prev => prev + '\n✅ Login endpoint working');
                setResult(prev => prev + '\n✅ Authentication successful');
                Alert.alert('Success', 'Backend connection is working perfectly!');
            } else {
                setResult(prev => prev + `\n❌ Login failed: ${loginData.message || 'Unknown error'}`);
                Alert.alert('Login Error', loginData.message || 'Authentication failed');
            }
            
        } catch (error: any) {
            console.error('Connection test error:', error);
            setResult(prev => prev + `\n❌ Connection failed: ${error.message}`);
            Alert.alert('Connection Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Backend Connection Test</Text>
            
            <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={testConnection}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    {loading ? 'Testing...' : 'Test Connection'}
                </Text>
            </TouchableOpacity>
            
            {result ? (
                <View style={styles.resultContainer}>
                    <Text style={styles.resultText}>{result}</Text>
                </View>
            ) : null}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 30,
        color: '#333',
    },
    button: {
        backgroundColor: '#1b62fc',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 20,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    resultContainer: {
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    resultText: {
        fontSize: 14,
        color: '#333',
        fontFamily: 'monospace',
        lineHeight: 20,
    },
});

export default TestBackendConnection;
