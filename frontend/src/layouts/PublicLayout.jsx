import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-cherry p-0 sm:p-4 transition-all duration-500">
      <Navbar />
      <main className="flex-grow bg-vanilla rounded-3xl sm:rounded-[2.5rem] shadow-2xl border-4 border-cherry/20 overflow-hidden flex flex-col relative">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;
