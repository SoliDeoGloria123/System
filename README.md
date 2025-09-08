# Sistema de Gestión de Productos - Full Stack Mobile App

Una aplicación móvil completa desarrollada con React Native (Expo) y Node.js que permite la gestión de productos con roles de usuario diferenciados.

## 🚀 Características

- **Autenticación JWT** con roles (Admin/Coordinador)
- **CRUD completo** para Usuarios, Categorías, Subcategorías y Productos
- **Dashboards diferenciados** según rol de usuario
- **Compatibilidad multiplataforma** (Android, iOS, Web)
- **Base de datos MongoDB** con datos de prueba
- **API RESTful** con Node.js y Express
- **Sistema de reportes** y configuraciones

## 🏗️ Arquitectura

### Backend (Node.js + Express + MongoDB)
- API RESTful con autenticación JWT
- Middleware de autorización basado en roles
- Modelos de datos con Mongoose
- Seeding automático de datos de prueba

### Frontend (React Native + Expo)
- Interfaz multiplataforma
- Navegación basada en roles
- Servicios de almacenamiento cross-platform
- Componentes reutilizables

## 🔧 Instalación y Uso

### Prerequisitos
- Node.js (v14 o superior)
- MongoDB
- Expo CLI
- Android Studio / Xcode (para desarrollo móvil)

### Backend
```bash
cd Backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npx expo start
```

## 🔑 Credenciales de Prueba

### Administrador
- **Usuario**: `admin`
- **Contraseña**: `admin123`
- **Permisos**: Acceso completo a todos los módulos

### Coordinador
- **Usuario**: `coordinador`
- **Contraseña**: `coord123`
- **Permisos**: Gestión limitada (sin eliminar productos ni gestionar usuarios)

## 📱 Funcionalidades por Rol

### Administrador
- ✅ Gestión completa de usuarios
- ✅ CRUD de categorías y subcategorías
- ✅ CRUD completo de productos
- ✅ Reportes y estadísticas
- ✅ Configuraciones del sistema

### Coordinador
- ✅ Gestión de categorías y subcategorías
- ✅ Crear y editar productos
- ❌ No puede eliminar productos
- ❌ No puede gestionar usuarios
- ✅ Reportes limitados

## 🌐 Endpoints de la API

```
POST /api/auth/login        # Autenticación
GET  /api/users            # Gestión de usuarios
GET  /api/categories       # Gestión de categorías
GET  /api/subcategories    # Gestión de subcategorías
GET  /api/products         # Gestión de productos
GET  /api/reports/:type    # Reportes
GET  /api/settings         # Configuraciones
```

## 📊 Estado del Proyecto

- ✅ Backend completo y funcional
- ✅ Frontend multiplataforma
- ✅ Autenticación y autorización
- ✅ CRUD completo implementado
- ✅ Dashboards diferenciados
- ✅ Compatibilidad Android/iOS/Web
- ✅ Datos de prueba poblados

## 🛠️ Tecnologías Utilizadas

**Backend:**
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT para autenticación
- bcrypt para encriptación

**Frontend:**
- React Native
- Expo
- TypeScript
- AsyncStorage
- React Native Navigation

## 📞 Soporte

Para dudas o reportes de errores, crear un issue en este repositorio.

---

**Desarrollado con ❤️ para SENA - ADSO**
