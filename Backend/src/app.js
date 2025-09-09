require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const { errorHandler, notFound  } = require('./middleware/errorHandler');

const apiRoutes = require('./routes');

const app = express();

app.use(cors({
    origin: [
        process.env.FRONTEND_URL ||  'http://localhost:3000', 
        'exp://0.0.0.0:8081',
        'exp://0.0.0.0:8082',
        'exp://0.0.0.0:8083',
        'http://0.0.0.0:8081',
        'http://0.0.0.0:8082',
        'http://0.0.0.0:8083',
        'http://localhost:8081',
        'http://localhost:8082',
        'http://localhost:8083',
        // Direcciones de red local para Expo
        'exp://172.16.101.193:8081',
        'http://172.16.101.193:8081',
        'http://172.16.101.193:5000',
        // Permitir todas las IPs para desarrollo
        '*'
    ],
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
        next();
    });
}

//configuracion de rutas
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
    console.log('GET / Peticion recibida desde', req.ip);
    res.status(200).json({
        success: true,
        message: 'servicio de api de gestion de productos',
        version: '1.0.0',
        status: 'running',
        timestamp: new Date,
        clientIp: req.ip,
     });
});

app.use(notFound);
app.use(errorHandler);

// conexion a la base de datos
const connectDB = async () => {
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI,);
        console.log(`MongoDB Conectado: ${conn.connection.host}`);
    } catch (error) {
        // su la conexión falla
        console.error('Error conectado a MongoDB:' ,error.message);
        process.exit(1);
    }
};

// inicio de servidor
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try{
        await connectDB();

        const HOST = process.env.HOST || '0.0.0.0';
        app.listen(PORT, HOST, () =>{
            console.log(
                `Servidor iniciado
                puerto : ${PORT.toString().padEnd(49)} || Modo: ${process.env.NODE_ENV ||
                     'development'.padEnd(37)} ||
                      URL local: http://localhost:${PORT.toString().padEnd(37)} ||
                      URL red: http://${HOST}:${PORT.toString().padEnd(37)}

                      enpoints disponibles:
                      *Get /- informacion del servicio
                      *Get /api - informacion de la api
                      *post /api/auth/login - login -Login
                      *Get /api/users - Gestion de usuarios
                      *Get /api/categories - Gestion de categorias
                      *Get /api/subcategories - Gestion de subcategorias
                      *Get /api/products - Gestion de productos
                      
                      DOCUMENTACION DE POSTMAN:`);
        });
    } catch (error) {
        console.error('Error al iniciar el servidor:', error.message);
        process.exit(1);
    }
};

process.on('uncaughtException', (err) =>{
    console.error('Uncaught Exception', err.message);
    process.exit(1);
});
//Inicia el servidor 
startServer();

process.on('unhandledRejection', (err) =>{
    console.error('Unhandled Promise Rejection', err.message);
    process.exit(1);
});

process.on('SIGTERM', () => {
    console.log('SIGTERM recibido. Cerrando servidor graceful...');
    mongoose.connection.close(() => {
        console.log('Conexión a MongoDB cerrada.');
        process.exit(0);
    });
});
module.exports = app; // Exporta la aplicación para pruebas u otros usoscls
