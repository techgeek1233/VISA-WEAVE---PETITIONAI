import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import {
  LayoutDashboard, FileText, Upload, MessageSquare,
  Users, Settings, LogOut, ChevronLeft, ChevronRight,
  Scale, Shield, Briefcase
} from 'lucide-react';

const navItems = {
  user: [
    { to: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
    { to: '/petitions',  label: 'Petitions',  icon: FileText },
    { to: '/documents',  label: 'Documents',  icon: Upload },
    { to: '/ai-chat',    label: 'AI Assistant', icon: MessageSquare },
    { to: '/settings',   label: 'Settings',   icon: Settings },
  ],
  attorney: [
    { to: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
    { to: '/petitions',  label: 'Cases',      icon: Briefcase },
    { to: '/documents',  label: 'Documents',  icon: Upload },
    { to: '/ai-chat',    label: 'AI Assistant', icon: MessageSquare },
    { to: '/settings',   label: 'Settings',   icon: Settings },
  ],
  admin: [
    { to: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
    { to: '/petitions',  label: 'All Cases',  icon: FileText },
    { to: '/admin',      label: 'Admin Panel', icon: Shield },
    { to: '/documents',  label: 'Documents',  icon: Upload },
    { to: '/ai-chat',    label: 'AI Assistant', icon: MessageSquare },
    { to: '/settings',   label: 'Settings',   icon: Settings },
  ],
};

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const links = navItems[user?.role] || navItems.user;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className={`relative flex flex-col h-screen glass border-r border-white/10 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'} shrink-0`}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-5 py-6 border-b border-white/10 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent flex items-center justify-center shrink-0 shadow-glow">
          <Scale size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-lg font-bold text-white">Petition</span>
            <span className="text-lg font-bold text-primary-400">AI</span>
          </div>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`
            }
            title={collapsed ? label : ''}
          >
            <Icon size={20} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className={`border-t border-white/10 px-3 py-4 space-y-2`}>
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl glass">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-primary-400 capitalize">{user?.role}</p>
            </div>
          </div>
        )}
        <button onClick={handleLogout} className={`sidebar-link w-full text-danger hover:bg-danger/10 ${collapsed ? 'justify-center px-2' : ''}`} title="Logout">
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-8 w-6 h-6 rounded-full bg-primary-600 border border-primary-500 flex items-center justify-center text-white hover:bg-primary-500 transition-colors shadow-glow"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
