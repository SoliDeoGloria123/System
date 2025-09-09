// Test para obtener datos de productos
const fetch = require('node-fetch');

async function testProducts() {
    try {
        // Login
        const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: 'admin',
                password: 'admin123'
            })
        });
        
        const loginData = await loginResponse.json();
        console.log('Login exitoso:', loginData.success);
        
        if (loginData.success) {
            // Obtener productos
            const productsResponse = await fetch('http://localhost:5000/api/products', {
                headers: {
                    'Authorization': `Bearer ${loginData.data.token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const productsData = await productsResponse.json();
            console.log('Productos response:', JSON.stringify(productsData, null, 2));
            
            if (productsData.data && productsData.data.length > 0) {
                console.log('Estructura del primer producto:', JSON.stringify(productsData.data[0], null, 2));
            }
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

testProducts();
