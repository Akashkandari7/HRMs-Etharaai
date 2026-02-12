/*
 * HRMS Lite - Human Resource Management System
 * 
 * Developed by: Akash Khandari
 * College: KR Mangalam University
 * 
 * A lightweight HRMS for managing employees and attendance
 */

import { useState, useRef, useEffect } from 'react';
import { createContext, useContext } from 'react';
import './index.css';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import Toast from './components/Toast';

export const ToastContext = createContext();

export function useToast() {
  return useContext(ToastContext);
}

export const NavigationContext = createContext();

/* ── notification bell dropdown ── */
function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const notifications = [
    { id: 1, icon: 'person_add', text: 'New employee added to Engineering', time: '2 min ago', unread: true },
    { id: 2, icon: 'check_circle', text: 'Attendance marked for today', time: '15 min ago', unread: true },
    { id: 3, icon: 'info', text: 'System update completed', time: '1 hr ago', unread: false },
    { id: 4, icon: 'warning', text: '3 employees unmarked today', time: '2 hr ago', unread: false },
  ];

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200"
      >
        <span className="material-symbols-outlined text-xl">notifications</span>
        {unreadCount > 0 && <span className="notif-badge"></span>}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 glass-dropdown z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-blue-500/10">
            <span className="text-sm font-semibold text-white">Notifications</span>
            <span className="text-xs text-blue-400 cursor-pointer hover:text-blue-300">{unreadCount} new</span>
          </div>
          <div className="max-h-72 overflow-y-auto">
            {notifications.map(n => (
              <div key={n.id} className={`glass-dropdown-item py-3 ${n.unread ? 'bg-blue-500/5' : ''}`}>
                <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${n.unread ? 'bg-blue-500/15 text-blue-400' : 'bg-white/5 text-slate-500'}`}>
                  <span className="material-symbols-outlined text-base">{n.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs ${n.unread ? 'text-slate-200' : 'text-slate-400'}`}>{n.text}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{n.time}</p>
                </div>
                {n.unread && <span className="h-2 w-2 rounded-full bg-blue-400 flex-shrink-0"></span>}
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-blue-500/10 text-center">
            <button className="text-xs text-blue-400 hover:text-blue-300 font-medium">View all notifications</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── quick actions dropdown ── */
function QuickActions({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="glass-btn px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5"
      >
        <span className="material-symbols-outlined text-base">bolt</span>
        Quick Actions
        <span className={`material-symbols-outlined text-base transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>expand_more</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 glass-dropdown z-50">
          <div className="py-1">
            <button className="glass-dropdown-item" onClick={() => { onNavigate('employees'); setOpen(false); }}>
              <span className="material-symbols-outlined text-lg text-blue-400">person_add</span>
              Add Employee
            </button>
            <button className="glass-dropdown-item" onClick={() => { onNavigate('attendance'); setOpen(false); }}>
              <span className="material-symbols-outlined text-lg text-emerald-400">event_available</span>
              Mark Attendance
            </button>
            <div className="glass-dropdown-divider" />
            <button className="glass-dropdown-item">
              <span className="material-symbols-outlined text-lg text-amber-400">download</span>
              Export Report
            </button>
            <button className="glass-dropdown-item">
              <span className="material-symbols-outlined text-lg text-purple-400">settings</span>
              Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── mobile nav slide-out ── */
function MobileNav({ currentPage, onNavigate, isOpen, onClose }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'employees', label: 'Employees', icon: 'people' },
    { id: 'attendance', label: 'Attendance', icon: 'event_available' },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="mobile-nav-overlay absolute inset-0" onClick={onClose}></div>
      <div className="mobile-nav-panel relative w-72 h-full flex flex-col p-5">
        {/* header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg h-10 w-10 flex items-center justify-center text-white font-bold text-lg">
              HR
            </div>
            <div>
              <h1 className="text-white text-base font-semibold">HRMS Lite</h1>
              <p className="text-blue-300/60 text-xs">Admin Portal</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* nav */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-300 w-full text-left ${currentPage === item.id
                ? 'nav-item-active text-blue-300'
                : 'text-slate-400 hover:text-blue-300 hover:bg-white/5'
                }`}
              onClick={() => { onNavigate(item.id); onClose(); }}
            >
              <span className={`material-symbols-outlined text-xl ${currentPage === item.id ? 'text-blue-400' : 'text-slate-500'}`}>
                {item.icon}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* user info at bottom */}
        <div className="glass-card flex items-center gap-3 p-3 rounded-xl mt-4">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-medium text-sm">
            AK
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">Akash Khandari</p>
            <p className="text-xs text-blue-300/50 truncate">Admin</p>
          </div>
        </div>
      </div>
    </div>
  );
}


function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [toasts, setToasts] = useState([]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'employees': return <Employees />;
      case 'attendance': return <Attendance />;
      default: return <Dashboard />;
    }
  };

  return (
    <ToastContext.Provider value={showToast}>
      <NavigationContext.Provider value={setCurrentPage}>
        {/* decorative floating orbs */}
        <div className="bg-orb bg-orb-1"></div>
        <div className="bg-orb bg-orb-2"></div>
        <div className="bg-orb bg-orb-3"></div>

        <div className="flex min-h-screen relative z-10">
          <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />

          <main className="flex-1 flex flex-col min-h-screen">
            {/* top header bar - desktop + mobile */}
            <header className="glass-header sticky top-0 z-30 flex items-center justify-between px-6 py-3">
              {/* left side - mobile menu + breadcrumb */}
              <div className="flex items-center gap-3">
                <button
                  className="lg:hidden p-2 text-blue-300 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                  onClick={() => setMobileNavOpen(true)}
                >
                  <span className="material-symbols-outlined">menu</span>
                </button>
                <div className="flex items-center gap-2 lg:hidden">
                  <div className="bg-blue-500 rounded-lg h-7 w-7 flex items-center justify-center text-white font-bold text-xs">HR</div>
                  <span className="text-white font-semibold text-sm">HRMS Lite</span>
                </div>
                {/* breadcrumb on desktop */}
                <div className="hidden lg:flex items-center gap-2 text-sm">
                  <span className="text-slate-500">Home</span>
                  <span className="text-slate-600">/</span>
                  <span className="text-blue-300 capitalize">{currentPage}</span>
                </div>
              </div>

              {/* right side - actions */}
              <div className="flex items-center gap-2">
                <QuickActions onNavigate={setCurrentPage} />
                <NotificationBell />
              </div>
            </header>

            <div className="flex-1 p-6 lg:p-8 animate-fade-in">
              {renderPage()}
            </div>
          </main>

          {/* mobile nav */}
          <MobileNav
            currentPage={currentPage}
            onNavigate={setCurrentPage}
            isOpen={mobileNavOpen}
            onClose={() => setMobileNavOpen(false)}
          />

          {/* toasts */}
          <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
            {toasts.map(toast => (
              <Toast key={toast.id} message={toast.message} type={toast.type} />
            ))}
          </div>
        </div>
      </NavigationContext.Provider>
    </ToastContext.Provider>
  );
}

export default App;
