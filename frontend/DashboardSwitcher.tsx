import React from 'react';
import { View } from 'react-native';
import ModernAdminDashboard from './ModernAdminDashboard';
import ModernCoordinatorDashboard from './ModernCoordinatorDashboard';
// Import original dashboards as fallback
import AdminDashboard from './AdminDashboard';
import CoordinatorDashboard from './CoordinatorDashboard';

interface DashboardSwitcherProps {
  userData: any;
  onLogout: () => void;
  onNavigate?: (module: string) => void;
  currentModule?: string;
  onBack?: () => void;
  useModernDesign?: boolean; // Toggle between modern and original design
}

const DashboardSwitcher: React.FC<DashboardSwitcherProps> = ({
  userData,
  onLogout,
  onNavigate,
  currentModule,
  onBack,
  useModernDesign = true, // Default to modern design
}) => {
  const userRole = userData?.role;

  // Modern Design Dashboards
  if (useModernDesign) {
    if (userRole === 'admin') {
      return (
        <ModernAdminDashboard
          userData={userData}
          onLogout={onLogout}
          onNavigate={onNavigate}
          currentModule={currentModule}
          onBack={onBack}
        />
      );
    } else if (userRole === 'coordinador') {
      return (
        <ModernCoordinatorDashboard
          userData={userData}
          onLogout={onLogout}
          onNavigate={onNavigate}
          currentModule={currentModule}
          onBack={onBack}
        />
      );
    }
  }

  // Original Design Dashboards (Fallback)
  if (userRole === 'admin') {
    return (
      <AdminDashboard
        userData={userData}
        onLogout={onLogout}
        onNavigate={onNavigate || (() => {})}
        currentModule={currentModule}
        onBack={onBack}
      />
    );
  } else if (userRole === 'coordinador') {
    return (
      <CoordinatorDashboard
        userData={userData}
        onLogout={onLogout}
        onNavigate={onNavigate || (() => {})}
        currentModule={currentModule}
        onBack={onBack}
      />
    );
  }

  // Default fallback
  return <View />;
};

export default DashboardSwitcher;
