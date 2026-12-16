import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

const Navbar = () => {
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
          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-4">
              <Link to="/login" className="text-vanilla font-bold hover:opacity-80 text-sm uppercase tracking-wider">
                Login
              </Link>
              <Link to="/login" className="px-6 py-2 bg-vanilla text-cherry text-sm font-bold uppercase tracking-wider rounded-full hover:bg-vanilla-dark transition-colors shadow-md">
                Get Started
              </Link>
            </div>
          </div>
          
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
