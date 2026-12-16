import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-brown-800 text-cream-100 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-3xl font-black tracking-tighter mb-4">
              UniVents<span className="text-brown-400">.</span>
            </h2>
            <p className="text-cream-200 font-medium text-lg mb-6">
              Your campus. Your events. Your experience.
            </p>
            <p className="text-brown-400 text-sm">
              &copy; 2026 UniVents. All rights reserved.
            </p>
          </div>
          
          <div>
            <h3 className="font-bold uppercase tracking-widest text-brown-400 mb-4">Platform</h3>
            <ul className="space-y-3">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold uppercase tracking-widest text-brown-400 mb-4">Portals</h3>
            <ul className="space-y-3">
              <li><Link to="/login" className="hover:text-white transition-colors">Student Login</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Register as Student</Link></li>
              <li><Link to="/admin/login" className="hover:text-white transition-colors text-brown-400">Admin Login</Link></li>
            </ul>
          </div>
          
        </div>
      </div>
    </footer>
  );
};

export default Footer;
