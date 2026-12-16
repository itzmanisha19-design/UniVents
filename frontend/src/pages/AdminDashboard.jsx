import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, FileCheck2, User, Calendar as CalendarIcon, MessageSquare, CheckCircle } from 'lucide-react';
import { adminApi } from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [error, setError] = useState('');
  const [showStudents, setShowStudents] = useState(false);
  const [stats, setStats] = useState({
    totalEvents: 0,
    pendingSubmissions: 0,
    publishedEvents: 0,
    totalStudents: 0,
    feedbackReceived: 0
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setError('');
        const [studentList, dashboardStats] = await Promise.all([
          adminApi.getStudents(),
          adminApi.getDashboardStats(),
        ]);
        setStudents(studentList);
        setStats(dashboardStats);
      } catch (err) {
        console.error("Error fetching admin dashboard data:", err);
        setError(err.message || 'Failed to load admin dashboard data.');
      } finally {
        setLoadingStudents(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <section>
        <h1 className="text-2xl md:text-3xl font-quiche text-brown-800">
          Admin Dashboard
        </h1>
        <p className="text-xs text-brown-600 mt-1">
          Overview of UniVents system metrics and activities.
        </p>
      </section>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total Events', count: stats.totalEvents, icon: CalendarIcon, color: 'text-cherry', bg: 'bg-cherry/10' },
          { label: 'Published', count: stats.publishedEvents, icon: CheckCircle, color: 'text-green-700', bg: 'bg-green-200/60' },
          { label: 'Pending', count: stats.pendingSubmissions, icon: FileCheck2, color: 'text-amber-800', bg: 'bg-amber-200/60' },
          { label: 'Students', count: loadingStudents ? '-' : students.length, icon: Users, color: 'text-brown-800', bg: 'bg-[#E6D9CC]' },
          { label: 'Feedback', count: stats.feedbackReceived, icon: MessageSquare, color: 'text-brown-600', bg: 'bg-[#E6D9CC]' },
        ].map((stat, i) => (
          <div key={i} className="bg-[#F3EAE0] p-3.5 rounded-xl shadow-sm border border-[#D9C7B6] flex flex-col items-center justify-center text-center">
            <div className={`p-2 rounded-lg ${stat.bg} ${stat.color} mb-2`}>
              <stat.icon size={18} />
            </div>
            <h3 className="font-black text-xl text-brown-800 leading-none">{stat.count}</h3>
            <p className="text-[10px] font-mono text-brown-800/65 uppercase tracking-widest mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5">
        <div className="bg-[#F3EAE0] rounded-2xl shadow-sm border border-[#D9C7B6] p-4 md:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-lg font-bold text-brown-800">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div 
              onClick={() => setShowStudents(!showStudents)}
              className={`p-4 rounded-xl shadow-sm border transition-all cursor-pointer flex items-center justify-center gap-3 ${showStudents ? 'bg-[#DFCFC0] border-brown-600/40 shadow' : 'bg-[#EADFD3] border-[#D5C2B0] hover:bg-[#E2D3C4]'}`}
            >
              <Users size={22} className="text-brown-600 shrink-0" />
              <div className="text-left">
                <h3 className="text-sm font-bold text-brown-800">View Students</h3>
                <p className="text-[10px] font-mono text-brown-800/65 uppercase">Manage registered accounts</p>
              </div>
            </div>
            <div
              onClick={() => navigate('/admin/submissions')}
              className="bg-[#EADFD3] hover:bg-[#E2D3C4] p-4 rounded-xl shadow-sm border border-[#D5C2B0] transition-all cursor-pointer flex items-center justify-center gap-3"
            >
              <FileCheck2 size={22} className="text-cherry shrink-0" />
              <div className="text-left">
                <h3 className="text-sm font-bold text-brown-800">Poster Approvals</h3>
                <p className="text-[10px] font-mono text-brown-800/65 uppercase">{stats.pendingSubmissions} pending review</p>
              </div>
            </div>
            <div
              onClick={() => navigate('/admin/events')}
              className="bg-[#EADFD3] hover:bg-[#E2D3C4] p-4 rounded-xl shadow-sm border border-[#D5C2B0] transition-all cursor-pointer flex items-center justify-center gap-3"
            >
              <CalendarIcon size={22} className="text-brown-600 shrink-0" />
              <div className="text-left">
                <h3 className="text-sm font-bold text-brown-800">Manage Events</h3>
                <p className="text-[10px] font-mono text-brown-800/65 uppercase">{stats.totalEvents} total events</p>
              </div>
            </div>
          </div>
        </div>

        {showStudents && (
          <div className="bg-[#F3EAE0] rounded-2xl shadow-sm border border-[#D9C7B6] p-4 md:p-5 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-brown-800">Registered Students Directory</h2>
              <span className="bg-[#E6D9CC] text-brown-800 px-3 py-1 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider">
                Total: {students.length}
              </span>
            </div>

            {loadingStudents ? (
              <div className="text-center py-8 text-brown-800/60 font-mono text-xs uppercase tracking-widest">
                Loading students...
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-8 text-brown-800/60 font-mono text-xs uppercase tracking-widest">
                No students registered yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#D9C7B6]">
                      <th className="py-2.5 px-3 text-[11px] font-bold font-mono uppercase tracking-widest text-brown-800/65">Student Info</th>
                      <th className="py-2.5 px-3 text-[11px] font-bold font-mono uppercase tracking-widest text-brown-800/65">College Details</th>
                      <th className="py-2.5 px-3 text-[11px] font-bold font-mono uppercase tracking-widest text-brown-800/65">Contact</th>
                      <th className="py-2.5 px-3 text-[11px] font-bold font-mono uppercase tracking-widest text-brown-800/65 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b border-[#E6D9CC] hover:bg-[#EADFD3] transition-colors">
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#E6D9CC] flex items-center justify-center text-brown-600">
                              <User size={15} />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-brown-800">{student.fullName || 'Incomplete Profile'}</p>
                              <p className="text-[11px] font-mono text-brown-800/60 uppercase">{student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          {student.profileCompleted ? (
                            <div>
                              <p className="font-bold text-xs text-brown-800">{student.department}</p>
                              <p className="text-[11px] font-mono text-brown-800/60 uppercase">
                                Year {student.yearOfStudy} &bull; ID: {student.studentId}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-brown-400 italic">N/A</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="text-xs text-brown-800">{student.phone || '-'}</p>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${student.profileCompleted ? 'bg-green-200/70 text-green-800' : 'bg-yellow-200/70 text-yellow-800'}`}>
                            {student.profileCompleted ? 'Active' : 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
