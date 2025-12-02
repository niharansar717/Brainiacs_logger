import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  Bell, 
  LogOut, 
  Download,
  Settings
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Listen for PWA install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        }
        setDeferredPrompt(null);
      });
    }
  };

  const isActive = (path: string) => location.pathname === path;

  // Sidebar Item (Desktop)
  const SidebarItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => (
    <button
      onClick={() => navigate(to)}
      className={`w-full flex items-center space-x-3 px-4 py-3 transition-all duration-200 transform skew-x-[-10deg] ${
        isActive(to) 
          ? 'bg-racing-red text-white border-l-4 border-white translate-x-2' 
          : 'text-gray-400 hover:text-white hover:bg-racing-dark'
      }`}
    >
      <div className="transform skew-x-[10deg] flex items-center space-x-3">
        <Icon size={20} />
        <span className="font-semibold uppercase tracking-wider">{label}</span>
      </div>
    </button>
  );

  // Bottom Nav Item (Mobile)
  const BottomNavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => (
    <button
      onClick={() => navigate(to)}
      className={`flex flex-col items-center justify-center w-full py-2 transition-colors ${
        isActive(to) ? 'text-racing-red' : 'text-gray-500'
      }`}
    >
      <Icon size={24} strokeWidth={isActive(to) ? 3 : 2} />
      <span className="text-[10px] font-bold uppercase mt-1">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-racing-black text-white flex flex-col md:flex-row overflow-hidden">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-neutral-900 border-r border-racing-dark h-screen z-20">
        <div className="p-6 border-b border-racing-red/30">
          <h1 className="text-2xl font-black italic tracking-tighter text-white">
            BRAINIACS<span className="text-racing-red">RACING</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">Team Portal</p>
        </div>

        <div className="flex-1 py-8 space-y-2 overflow-y-auto">
          {user?.role === UserRole.ADMIN ? (
            <>
              <SidebarItem to="/admin" icon={LayoutDashboard} label="Pit Wall" />
              <SidebarItem to="/admin/members" icon={Users} label="Team Roster" />
              <SidebarItem to="/admin/tasks" icon={CheckSquare} label="All Tasks" />
            </>
          ) : (
            <>
              <SidebarItem to="/dashboard" icon={LayoutDashboard} label="Cockpit" />
              <SidebarItem to="/tasks" icon={CheckSquare} label="Tasks" />
              <SidebarItem to="/team" icon={Users} label="Crew" />
            </>
          )}
          <SidebarItem to="/announcements" icon={Bell} label="Briefings" />
        </div>

        <div className="p-4 border-t border-racing-dark space-y-2">
           {deferredPrompt && (
              <button 
                onClick={handleInstallClick}
                className="w-full mb-2 bg-white text-black text-xs font-bold uppercase py-2 flex items-center justify-center space-x-2 rounded hover:bg-gray-200"
              >
                <Download size={14} /> <span>Install App</span>
              </button>
            )}
            <div className="px-4 py-2 mb-2 bg-racing-dark rounded skew-x-[-10deg] border-l-2 border-racing-red">
              <div className="skew-x-[10deg]">
                <p className="text-xs text-gray-400 uppercase">Logged in as</p>
                <p className="font-bold truncate text-sm">{user?.name}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center space-x-3 px-4 py-2 text-gray-500 hover:text-racing-red transition-colors"
            >
              <LogOut size={18} />
              <span className="text-sm font-bold uppercase">Sign Out</span>
            </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full z-50 bg-neutral-900/95 backdrop-blur border-b border-racing-red p-3 flex justify-between items-center shadow-lg">
        <h1 className="text-lg font-bold italic tracking-tighter">BRAINIACS<span className="text-racing-red">RACING</span></h1>
        <div className="flex items-center space-x-3">
          {deferredPrompt && (
              <button onClick={handleInstallClick} className="text-racing-red animate-pulse">
                <Download size={20} />
              </button>
          )}
          <button onClick={logout} className="text-gray-400">
             <LogOut size={20} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden pt-16 pb-20 md:pt-0 md:pb-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-screen">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-neutral-900 border-t border-racing-dark z-50 pb-safe">
        <div className="flex justify-around items-center">
          {user?.role === UserRole.ADMIN ? (
            <>
              <BottomNavItem to="/admin" icon={LayoutDashboard} label="Home" />
              <BottomNavItem to="/admin/members" icon={Users} label="Team" />
              <BottomNavItem to="/admin/tasks" icon={CheckSquare} label="Tasks" />
            </>
          ) : (
             <>
              <BottomNavItem to="/dashboard" icon={LayoutDashboard} label="Home" />
              <BottomNavItem to="/tasks" icon={CheckSquare} label="Tasks" />
              <BottomNavItem to="/team" icon={Users} label="Team" />
            </>
          )}
           <BottomNavItem to="/announcements" icon={Bell} label="Alerts" />
        </div>
      </nav>
    </div>
  );
};

export default Layout;