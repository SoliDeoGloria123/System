//Componente principal de la aplicacion
import React from 'react';
import { AuthProvider } from './SimpleAuthContext';
import ImprovedResponsiveLoginScreen from './ImprovedResponsiveLoginScreen';
import ResponsivePremiumDashboard from './ResponsivePremiumDashboard';
import { useAuth } from './SimpleAuthContext';

// Main App Content
const AppContent: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <ImprovedResponsiveLoginScreen />; // Show login while loading
    }

    return user ? <ResponsivePremiumDashboard /> : <ImprovedResponsiveLoginScreen />;
};

// Main App with Auth Provider
export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
