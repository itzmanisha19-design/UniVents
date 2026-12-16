import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  FileCheck2, 
  Users, 
  MessageSquare,
  LogOut,
  Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Event Management', path: '/admin/events', icon: Calendar },
    { name: 'Submission Management', path: '/admin/submissions', icon: FileCheck2 },
    { name: 'Student Management', path: '/admin/students', icon: Users },
    { name: 'Feedback Management', path: '/admin/feedback', icon: MessageSquare },
  ];

  return (
    <div className="w-64 bg-cherry text-vanilla flex flex-col h-screen sticky top-0">
      <div className="p-5 border-b border-white/10">
        <NavLink to="/admin/dashboard" className="flex items-center gap-2.5 text-vanilla font-normal text-2xl tracking-tight font-quiche">
          <img
            src="/univents-logo.png"
            alt="UniVents Logo"
            className="h-10 w-auto rounded-lg shadow-sm"
          />
          <span>UniVents</span>
        </NavLink>
        <p className="text-[10px] font-mono text-vanilla/60 mt-1.5 uppercase tracking-widest">Admin Console</p>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center px-3 py-3 text-sm font-bold rounded-xl transition-colors ${
                  isActive 
                    ? 'bg-white/20 text-white' 
                    : 'text-vanilla/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon className="mr-3 flex-shrink-0 h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center px-3 py-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-bold mr-3">
            A
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-white truncate">Administrator</p>
            <p className="text-xs text-vanilla/60 truncate">{currentUser?.email}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="flex w-full items-center px-3 py-2 text-sm font-bold text-red-300 rounded-xl hover:bg-white/10 transition-colors"
        >
          <LogOut className="mr-3 flex-shrink-0 h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
