import React, { useState } from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { ResearchProvider } from './context/ResearchContext';
import { Header } from './components/common/Header';
import { LandingScreen } from './components/common/LandingScreen';
import { AuthPage } from './components/auth/AuthPage';
import { StudentLayout } from './components/student/StudentLayout';
import { VendorLayout } from './components/vendor/VendorLayout';
import { TestModeHud } from './components/research/TestModeHud';

function AppContent() {
  const { authSession, role, setRole, activeOrderId, setActiveOrderId } = useAppState();
  const [showLanding, setShowLanding] = useState(false);
  const [selectedOrderForPass, setSelectedOrderForPass] = useState(null);

  if (!authSession) {
    return (
      <>
        <AuthPage />
        <TestModeHud />
      </>
    );
  }

  const handleSelectRoleFromLanding = (chosenRole) => {
    setRole(chosenRole);
    setShowLanding(false);
  };

  const handleSelectOrderNotification = (orderId) => {
    setActiveOrderId(orderId);
    setSelectedOrderForPass(orderId);
    if (role !== 'student') {
      setRole('student');
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink font-sans flex flex-col selection:bg-sage selection:text-sage-text">
      {/* Top Universal Header */}
      <Header
        onSelectOrder={handleSelectOrderNotification}
      />

      {/* Main Body */}
      <div className="flex-1">
        {showLanding ? (
          <LandingScreen onSelectRole={handleSelectRoleFromLanding} />
        ) : role === 'student' ? (
          <StudentLayout
            activeOrderIdOverride={selectedOrderForPass}
            onClearOrderOverride={() => setSelectedOrderForPass(null)}
          />
        ) : (
          <VendorLayout />
        )}
      </div>

      {/* Research HUD (discreet floating dock when Test Mode active) */}
      <TestModeHud />
    </div>
  );
}

export default function App() {
  return (
    <ResearchProvider>
      <AppStateProvider>
        <AppContent />
      </AppStateProvider>
    </ResearchProvider>
  );
}

