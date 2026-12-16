import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, User, X } from 'lucide-react';

const StudentNavbar = () => {
  const { userData, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/student/dashboard' },
    { name: 'Explore', path: '/student/explore' },
    { name: 'Saved', path: '/student/saved' },
    { name: 'My Events', path: '/student/my-events' },
    { name: 'My Submissions', path: '/student/my-submissions' },
    { name: 'Feedback', path: '/student/feedback' },
  ];

  return (
    <nav className="fixed w-full z-50 bg-white/95 backdrop-blur-md border-b border-cream-200 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex-shrink-0 flex items-center gap-2">
            <Link to="/student" className="flex items-center gap-2 text-2xl font-quiche font-bold text-brown-800 tracking-tight">
              <img
                src="/univents-logo.png"
                alt="UniVents Logo"
                className="h-10 w-auto rounded-lg border border-cream-200"
              />
              <span>UniVents</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-4 py-2 rounded-full font-bold uppercase tracking-wider text-xs transition-colors ${
                    isActive
                      ? 'bg-brown-800 text-cream-100'
                      : 'text-brown-800 hover:bg-cream-100 hover:text-brown-600'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/student/profile" className="flex items-center gap-2 bg-cream-100 px-3 sm:px-4 py-2 rounded-full hover:bg-cream-200 transition-colors">
              <div className="w-6 h-6 rounded-full bg-brown-800 flex items-center justify-center text-white">
                <User size={14} />
              </div>
              <span className="font-bold text-sm text-brown-800 hidden sm:block">
                {userData?.fullName?.split(' ')[0] || 'Profile'}
              </span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-brown-400 hover:text-cherry hover:bg-red-50 rounded-full transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle student menu"
              className="md:hidden p-2 rounded-xl text-brown-800 hover:bg-cream-100 transition-colors"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-cream-200 grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2 rounded-xl font-bold uppercase tracking-wider text-xs text-center ${
                    isActive
                      ? 'bg-brown-800 text-cream-100'
                      : 'bg-cream-100 text-brown-800 hover:bg-cream-200'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
};

export default StudentNavbar;
