
import React, { useState } from 'react';
import { AppNotification } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  notifications: AppNotification[];
  onMarkRead: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onLogout, notifications, onMarkRead }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const currentUser = localStorage.getItem('current_user') || 'مدير النظام';

  const tabs = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: '📊' },
    { id: 'projects', label: 'المشاريع', icon: '🏗️' },
    { id: 'transactions', label: 'دفتر الأستاذ', icon: '📓' },
    { id: 'vault', label: 'الخزنة', icon: '💰' },
    { id: 'hr', label: 'شؤون الموظفين', icon: '👥' },
    { id: 'subcontractors', label: 'مقاولي الباطن', icon: '👷' },
    { id: 'workspace', label: 'مساحة العمل الذكية', icon: '📝' },
    { id: 'ai-consultant', label: 'المستشار الذكي', icon: '✨' },
    { id: 'profile', label: 'الملف الشخصي', icon: '👤' },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-['Cairo']" dir="rtl">
      {/* Sidebar Matches Screenshot */}
      <aside className="w-72 bg-[#0f172a] text-white flex flex-col shrink-0 relative z-20 shadow-2xl">
        <div className="p-8 pb-10">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-3xl font-black tracking-tighter flex items-center gap-2">
              <span className="text-white">ERP</span>
              <span className="text-[#0ea5e9]">MORSY</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-2 opacity-80">نظام الإدارة المتكامل</p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 text-sm font-black group relative ${
                activeTab === tab.id 
                  ? 'bg-[#0ea5e9] text-white shadow-lg shadow-[#0ea5e9]/20' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {activeTab === tab.id && (
                <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-2 h-10 bg-white rounded-full"></div>
              )}
              <span className="text-xl">{tab.icon}</span>
              <span className="tracking-tight">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Profile Footer */}
        <div className="p-6 mt-auto">
          <div className="bg-slate-800/40 rounded-[2.5rem] p-5 border border-slate-700/30">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-[#0ea5e9] flex items-center justify-center font-black text-white shadow-xl text-xl">
                {currentUser.substring(0, 1)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-black truncate text-white">{currentUser}</p>
                <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mt-0.5">مدير النظام</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-3 py-3.5 bg-rose-500/10 text-rose-500 rounded-2xl text-[10px] font-black hover:bg-rose-500/20 transition-all border border-rose-500/20"
            >
              🚪 تسجيل الخروج من النظام
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header Bar */}
        <header className="h-24 bg-white border-b border-slate-100 flex items-center justify-between px-12 sticky top-0 z-10 shrink-0">
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">
            {tabs.find(t => t.id === activeTab)?.label}
          </h2>

          <div className="flex items-center gap-8">
            <div className="text-right hidden lg:block">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mb-1">حالة اتصال النظام</p>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-xs font-black text-emerald-500">MORSY-Online</span>
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              </div>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-14 h-14 bg-white hover:bg-slate-50 rounded-2xl transition-all border border-slate-200 shadow-sm flex items-center justify-center group"
              >
                <span className="text-2xl">🔔</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 bg-rose-500 text-white rounded-full border-4 border-white text-[10px] font-black flex items-center justify-center shadow-lg">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute top-20 left-0 w-[400px] bg-white border border-slate-100 shadow-2xl rounded-[2.5rem] z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                    <h4 className="font-black text-sm text-slate-800 tracking-tight">تنبيهات النظام</h4>
                    <button onClick={onMarkRead} className="text-[10px] text-sky-600 font-black hover:underline uppercase tracking-wider">تحديد الكل كقراءة</button>
                  </div>
                  <div className="max-h-[450px] overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="p-16 text-center text-slate-400">
                        <div className="text-5xl mb-4 opacity-20">📭</div>
                        <p className="text-sm font-black">لا توجد تنبيهات حالياً</p>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className={`p-6 border-b border-slate-50 hover:bg-sky-50/20 transition-all cursor-pointer group relative ${!n.read ? 'bg-sky-50/5' : ''}`}>
                          {!n.read && <div className="absolute right-0 top-4 bottom-4 w-1 bg-sky-500 rounded-l-full"></div>}
                          <p className={`text-[13px] font-bold leading-relaxed mb-2 ${n.type === 'error' || n.type === 'warn' ? 'text-rose-600' : 'text-slate-700'}`}>
                            {n.text}
                          </p>
                          <span className="text-[10px] text-slate-400 font-bold">{n.timestamp}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
          {children}
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
};

export default Layout;
