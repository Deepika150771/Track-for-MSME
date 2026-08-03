import React, { useState, useEffect } from 'react';
import { api } from './api/client';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import DataCapture from './pages/DataCapture';
import Benchmarking from './pages/Benchmarking';
import Reports from './pages/Reports';
import ClusterDashboard from './pages/ClusterDashboard';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import OnboardingModal from './components/OnboardingModal';

// Mobile bottom navigation
import { LayoutDashboard, FileSpreadsheet, BarChart3, FileText, Network } from 'lucide-react';

function MobileNav({ activeTab, setActiveTab }) {
  const items = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'datacapture', icon: FileSpreadsheet, label: 'Log Data' },
    { id: 'benchmarking', icon: BarChart3, label: 'Benchmark' },
    { id: 'reports', icon: FileText, label: 'Reports' },
    { id: 'cluster', icon: Network, label: 'Cluster' },
  ];
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950 border-t border-slate-800 flex">
      {items.map(({ id, icon: Icon, label }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex flex-col items-center py-2 gap-1 text-[10px] font-bold transition-colors ${
              isActive ? 'text-brand-400' : 'text-slate-600'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-brand-400' : 'text-slate-600'}`} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('carbontrack_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [dashboardKey, setDashboardKey] = useState(0); // force re-render on new entries

  // Prompt new users to fill onboarding profile
  useEffect(() => {
    if (user && !user.industry_sector) {
      setShowOnboarding(true);
    }
  }, [user]);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('carbontrack_token');
    localStorage.removeItem('carbontrack_user');
    setUser(null);
  };

  const handleOnboardingSave = async (formData) => {
    const result = await api.updateOnboarding(formData);
    setUser(result.user);
    localStorage.setItem('carbontrack_user', JSON.stringify(result.user));
  };

  const handleResetDemo = async () => {
    if (!confirm('Reset all demo data back to the original 3-month sample? This will delete any entries you added.')) return;
    await api.resetDemoSeed();
    setDashboardKey(k => k + 1);
  };

  const handleQuickAdd = () => {
    setActiveTab('datacapture');
  };

  const handleEntryAdded = () => {
    setDashboardKey(k => k + 1);
  };

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard key={dashboardKey} />;
      case 'datacapture': return <DataCapture onEntryAdded={handleEntryAdded} />;
      case 'benchmarking': return <Benchmarking key={dashboardKey} />;
      case 'reports': return <Reports key={dashboardKey} />;
      case 'cluster': return <ClusterDashboard />;
      default: return <Dashboard key={dashboardKey} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Sidebar — desktop only */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onResetDemo={handleResetDemo}
        onOpenOnboarding={() => setShowOnboarding(true)}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <Navbar
          user={user}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={handleLogout}
          onOpenOnboarding={() => setShowOnboarding(true)}
          onOpenQuickAdd={handleQuickAdd}
        />

        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          {renderPage()}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Onboarding Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        user={user}
        onSave={handleOnboardingSave}
      />
    </div>
  );
}
