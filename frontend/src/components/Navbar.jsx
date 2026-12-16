import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="bg-transparent py-4 relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2.5 text-vanilla font-normal text-2xl tracking-tight font-quiche">
              <img
                src="/univents-logo.png"
                alt="UniVents Logo"
                className="h-11 w-auto rounded-xl shadow-sm"
              />
              <span>UniVents</span>
            </Link>
          </div>

          {/* Center Navigation */}
          <div className="hidden md:flex space-x-8">
            <Link to="/" className="text-vanilla/90 font-bold hover:text-vanilla transition-colors uppercase tracking-widest text-sm">Home</Link>
            <Link to="/about" className="text-vanilla/90 font-bold hover:text-vanilla transition-colors uppercase tracking-widest text-sm">About</Link>
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-4">
              <Link to="/login" className="text-vanilla font-bold hover:opacity-80 text-sm uppercase tracking-wider">
                Login
              </Link>
              <Link to="/register" className="px-6 py-2 bg-vanilla text-cherry text-sm font-bold uppercase tracking-wider rounded-full hover:bg-cream-200 transition-colors shadow-md">
                Get Started
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-xl text-vanilla hover:bg-white/10 transition-colors"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden mt-2 bg-brown-800 border border-white/15 rounded-2xl p-4 space-y-2 shadow-xl">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-xl text-vanilla font-bold text-xs uppercase tracking-widest hover:bg-white/10"
            >
              Home
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-xl text-vanilla font-bold text-xs uppercase tracking-widest hover:bg-white/10"
            >
              About
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-xl text-vanilla font-bold text-xs uppercase tracking-widest hover:bg-white/10"
            >
              Login
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl bg-vanilla text-cherry text-center font-bold text-xs uppercase tracking-widest"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
