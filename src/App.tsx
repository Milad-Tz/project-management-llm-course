/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Menu, User as UserIcon, Shield, Briefcase, FileText, CheckSquare, RefreshCw } from 'lucide-react';
import { User } from './types.js';
import LoginView from './components/LoginView.js';
import Sidebar from './components/Sidebar.js';
import DashboardView from './components/DashboardView.js';
import ProjectsView from './components/ProjectsView.js';
import UsersView from './components/UsersView.js';
import ReportView from './components/ReportView.js';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('pm_token'));
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Validate session token on startup
  useEffect(() => {
    const validateSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          // Token invalid or expired
          handleLogout();
        }
      } catch (err) {
        console.error('Session validation failed:', err);
        // Do not force logout in case of network glitch
      } finally {
        setLoading(false);
      }
    };

    validateSession();
  }, [token]);

  const handleLoginSuccess = (newToken: string, loggedUser: User) => {
    localStorage.setItem('pm_token', newToken);
    setToken(newToken);
    setUser(loggedUser);
    setActiveTab('dashboard');
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (err) {
        console.error(err);
      }
    }
    localStorage.removeItem('pm_token');
    setToken(null);
    setUser(null);
    setActiveTab('dashboard');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4 font-sans" dir="rtl" id="app-loading-screen">
        <div className="h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-600 font-extrabold text-sm">در حال اعتبارسنجی نشست کاربری...</span>
      </div>
    );
  }

  if (!token || !user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  // Active Screen Selector
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            user={user} 
            token={token} 
            onNavigateToProjects={() => setActiveTab('projects')} 
          />
        );
      case 'projects':
        return <ProjectsView user={user} token={token} />;
      case 'users':
        return <UsersView token={token} />;
      case 'reports':
        return <ReportView token={token} user={user} />;
      default:
        return <DashboardView user={user} token={token} onNavigateToProjects={() => setActiveTab('projects')} />;
    }
  };

  const getTabLabel = () => {
    switch (activeTab) {
      case 'dashboard': return 'میز کار و خلاصه وضعیت';
      case 'projects': return 'کنترل و مدیریت پروژه‌ها';
      case 'users': return 'مدیریت کاربران سیستم (RBAC)';
      case 'reports': return 'گزارش‌گیری دوره‌ای پروژه‌ها';
      default: return 'مدیریت پروژه';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans antialiased" dir="rtl" id="app-dashboard-layout">
      {/* Sidebar (Right-aligned in RTL) */}
      <Sidebar 
        currentTab={activeTab} 
        setTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      {/* Main Content Pane (Left-aligned in RTL) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen" id="main-content-pane">
        {/* Top bar header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 print:hidden" id="app-header">
          {/* Right Header Side: Mobile toggle & Tab name */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg lg:hidden cursor-pointer"
              title="باز کردن منو"
              id="mobile-sidebar-toggle"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="font-black text-slate-800 text-base md:text-lg tracking-tight" id="active-tab-title">
              {getTabLabel()}
            </h2>
          </div>

          {/* Left Header Side: User profile dropdown trigger */}
          <div className="flex items-center gap-3" id="header-user-badge">
            <div className="hidden sm:flex flex-col text-left items-end">
              <span className="font-black text-xs text-slate-800">{user.name}</span>
              <span className="text-[10px] text-slate-400 font-bold font-mono">@{user.username}</span>
            </div>
            <div className="h-8 w-8 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs font-mono">
              {user.name.substring(0,2)}
            </div>
          </div>
        </header>

        {/* Dynamic View Display Canvas */}
        <main className="flex-1 p-6 md:p-8" id="view-display-canvas">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
