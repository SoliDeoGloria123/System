// Test de conectividad de la API
const testApi = async () => {
    try {
        console.log('Probando conexión a API...');
        const response = await fetch('http://172.16.101.193:5000/api', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        
        const data = await response.json();
        console.log('Respuesta de API:', data);
        
        // Test de login
        const loginResponse = await fetch('http://172.16.101.193:5000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: 'admin',
                password: 'admin123'
            })
        });
        
        const loginData = await loginResponse.json();
        console.log('Respuesta de login:', loginData);
        
    } catch (error) {
        console.error('Error en prueba de API:', error);
    }
};

testApi();
