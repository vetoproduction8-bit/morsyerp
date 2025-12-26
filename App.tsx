
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ProjectList from './components/ProjectList';
import TransactionLedger from './components/TransactionLedger';
import Subcontractors from './components/Subcontractors';
import AIConsultant from './components/AIConsultant';
import Workspace from './components/Workspace';
import Vault from './components/Vault';
import HumanResources from './components/HumanResources';
import Login from './components/Login';
import Profile from './components/Profile';
import { AppNotification, Project } from './types';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('is_auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('app_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('app_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // فحص تلقائي لمخاطر الميزانية عند بدء التطبيق
  useEffect(() => {
    const savedProjects = localStorage.getItem('projects_data');
    if (savedProjects) {
      const projects: Project[] = JSON.parse(savedProjects);
      projects.forEach(p => {
        if (p.spent > p.budget * 0.9 && p.status !== 'COMPLETED') {
          const alertId = `budget-alert-${p.id}`;
          if (!notifications.some(n => n.id === alertId)) {
            addNotification(`تحذير: مشروع "${p.name}" استهلك أكثر من 90% من الميزانية!`, 'warn', alertId);
          }
        }
      });
    }
  }, []);

  const addNotification = (text: string, type: AppNotification['type'] = 'info', customId?: string) => {
    const newNotif: AppNotification = {
      id: customId || Math.random().toString(36).substr(2, 9),
      text,
      type,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 20)); // احتفاظ بآخر 20 إشعار
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleLogin = (user: string) => {
    setIsAuthenticated(true);
    localStorage.setItem('is_auth', 'true');
    localStorage.setItem('current_user', user);
    addNotification(`مرحباً بك مجدداً يا ${user}`, 'success');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('is_auth');
    localStorage.removeItem('current_user');
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    const commonProps = { addNotification };
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'projects': return <ProjectList {...commonProps} />;
      case 'transactions': return <TransactionLedger {...commonProps} />;
      case 'vault': return <Vault {...commonProps} />;
      case 'hr': return <HumanResources {...commonProps} />;
      case 'subcontractors': return <Subcontractors />;
      case 'workspace': return <Workspace />;
      case 'ai-consultant': return <AIConsultant />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={handleLogout}
      notifications={notifications}
      onMarkRead={markAllRead}
    >
      <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500">
        {renderContent()}
      </div>
    </Layout>
  );
};

export default App;
