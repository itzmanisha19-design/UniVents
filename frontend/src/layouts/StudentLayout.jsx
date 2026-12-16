import React from 'react';
import { Outlet } from 'react-router-dom';
import StudentNavbar from '../components/StudentNavbar';
import Footer from '../components/Footer';

const StudentLayout = () => {
  return (
    <div className="min-h-screen bg-cream-100 flex flex-col font-sans">
      <StudentNavbar />
      {/* Add pt-20 to account for fixed navbar */}
      <main className="flex-grow pt-20">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default StudentLayout;
