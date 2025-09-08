const express = require('express');
const router = express.Router();

// Importar middlewares
const {
    verifyToken,
    verifyAdmin,
} = require('../middleware/auth');

// Mock data para configuraciones (en una app real usarías una base de datos)
let appSettings = {
    general: {
        appName: 'Sistema de Gestión de Productos',
        companyName: 'ADSO Enterprise',
        currency: 'COP',
        language: 'es',
        timezone: 'America/Bogota'
    },
    notifications: {
        emailNotifications: true,
        pushNotifications: true,
        lowStockAlerts: true,
        lowStockThreshold: 10
    },
    security: {
        sessionTimeout: 60,
        passwordExpiry: 90,
        requireStrongPassword: true,
        twoFactorAuth: false
    },
    inventory: {
        defaultCategory: '',
        autoGenerateCode: true,
        trackSerialNumbers: false,
        allowNegativeStock: false
    }
};

// Obtener configuraciones - Accesible para admin y coordinator
router.get('/', verifyToken, async (req, res) => {
    try {
        // Los coordinadores no pueden ver configuraciones de seguridad
        let settingsToReturn = { ...appSettings };
        
        if (req.user.role !== 'admin') {
            delete settingsToReturn.security;
        }

        res.json({
            success: true,
            data: settingsToReturn
        });
    } catch (error) {
        console.error('Error al obtener configuraciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener configuraciones'
        });
    }
});

// Actualizar configuraciones - Solo admin
router.put('/', verifyAdmin, async (req, res) => {
    try {
        const { general, notifications, security, inventory } = req.body;

        // Validar datos básicos
        if (general) {
            if (general.appName) appSettings.general.appName = general.appName;
            if (general.companyName) appSettings.general.companyName = general.companyName;
            if (general.currency) appSettings.general.currency = general.currency;
            if (general.language) appSettings.general.language = general.language;
            if (general.timezone) appSettings.general.timezone = general.timezone;
        }

        if (notifications) {
            if (typeof notifications.emailNotifications === 'boolean') {
                appSettings.notifications.emailNotifications = notifications.emailNotifications;
            }
            if (typeof notifications.pushNotifications === 'boolean') {
                appSettings.notifications.pushNotifications = notifications.pushNotifications;
            }
            if (typeof notifications.lowStockAlerts === 'boolean') {
                appSettings.notifications.lowStockAlerts = notifications.lowStockAlerts;
            }
            if (typeof notifications.lowStockThreshold === 'number') {
                appSettings.notifications.lowStockThreshold = notifications.lowStockThreshold;
            }
        }

        if (security) {
            if (typeof security.sessionTimeout === 'number') {
                appSettings.security.sessionTimeout = security.sessionTimeout;
            }
            if (typeof security.passwordExpiry === 'number') {
                appSettings.security.passwordExpiry = security.passwordExpiry;
            }
            if (typeof security.requireStrongPassword === 'boolean') {
                appSettings.security.requireStrongPassword = security.requireStrongPassword;
            }
            if (typeof security.twoFactorAuth === 'boolean') {
                appSettings.security.twoFactorAuth = security.twoFactorAuth;
            }
        }

        if (inventory) {
            if (inventory.defaultCategory) {
                appSettings.inventory.defaultCategory = inventory.defaultCategory;
            }
            if (typeof inventory.autoGenerateCode === 'boolean') {
                appSettings.inventory.autoGenerateCode = inventory.autoGenerateCode;
            }
            if (typeof inventory.trackSerialNumbers === 'boolean') {
                appSettings.inventory.trackSerialNumbers = inventory.trackSerialNumbers;
            }
            if (typeof inventory.allowNegativeStock === 'boolean') {
                appSettings.inventory.allowNegativeStock = inventory.allowNegativeStock;
            }
        }

        res.json({
            success: true,
            message: 'Configuraciones actualizadas correctamente',
            data: appSettings
        });
    } catch (error) {
        console.error('Error al actualizar configuraciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar configuraciones'
        });
    }
});

// Restablecer configuraciones por defecto - Solo admin
router.post('/reset', verifyAdmin, async (req, res) => {
    try {
        appSettings = {
            general: {
                appName: 'Sistema de Gestión de Productos',
                companyName: 'ADSO Enterprise',
                currency: 'COP',
                language: 'es',
                timezone: 'America/Bogota'
            },
            notifications: {
                emailNotifications: true,
                pushNotifications: true,
                lowStockAlerts: true,
                lowStockThreshold: 10
            },
            security: {
                sessionTimeout: 60,
                passwordExpiry: 90,
                requireStrongPassword: true,
                twoFactorAuth: false
            },
            inventory: {
                defaultCategory: '',
                autoGenerateCode: true,
                trackSerialNumbers: false,
                allowNegativeStock: false
            }
        };

        res.json({
            success: true,
            message: 'Configuraciones restablecidas a valores por defecto',
            data: appSettings
        });
    } catch (error) {
        console.error('Error al restablecer configuraciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al restablecer configuraciones'
        });
    }
});

module.exports = router;
