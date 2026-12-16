import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  FileText,
  MessageSquare,
  Search,
  Sparkles,
  Ticket,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { eventsApi, studentApi } from '../services/api';
import { isEventLiveNow } from '../utils/format';
import EventCard from '../components/EventCard';

const StudentDashboard = () => {
  const { userData } = useAuth();
  const [allEvents, setAllEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [savedIds, setSavedIds] = useState(new Set());
  const [submissionCount, setSubmissionCount] = useState(0);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [eventsList, regs, saved, subs] = await Promise.all([
        eventsApi.listApproved(),
        studentApi.getRegistrations(),
        studentApi.getSavedEvents(),
        studentApi.getSubmissions(),
      ]);
      setAllEvents(eventsList);
      setRegisteredIds(new Set(regs.map((r) => r.eventId)));
      setSavedIds(new Set(saved.map((e) => e.id)));
      setSubmissionCount(subs.length);
    } catch (err) {
      setError(err.message || 'Failed to load student dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleRegister = async (eventId, isRegistered, options = {}) => {
    setBusyId(eventId);
    setError('');
    try {
      if (isRegistered) {
        await studentApi.unregisterEvent(eventId);
      } else {
        await studentApi.registerEvent(eventId, Boolean(options.formConfirmed));
      }
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update registration.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleSave = async (eventId, isSaved) => {
    setBusyId(eventId);
    setError('');
    try {
      if (isSaved) {
        await studentApi.unsaveEvent(eventId);
      } else {
        await studentApi.saveEvent(eventId);
      }
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update saved event.');
    } finally {
      setBusyId(null);
    }
  };

  const firstName = userData?.fullName?.split(' ')[0] || 'Student';
  const liveEvents = allEvents.filter((ev) => isEventLiveNow(ev));
  const upcomingEvents = allEvents.filter((ev) => !isEventLiveNow(ev));
  const tabEvents = activeTab === 'live' ? liveEvents : upcomingEvents;

  const filteredEvents = tabEvents.filter((ev) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      ev.title.toLowerCase().includes(q) ||
      ev.category.toLowerCase().includes(q) ||
      ev.venue.toLowerCase().includes(q)
    );
  });

  const userInterests = (userData?.interests || []).map((i) => i.toLowerCase());
  const recommendedEvents =
    userInterests.length === 0
      ? []
      : allEvents.filter((ev) =>
          userInterests.some((interest) => ev.category.toLowerCase().includes(interest) || interest.includes(ev.category.toLowerCase()))
        );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5 animate-in fade-in duration-500">
      {/* Personalized Portal Header */}
      <section className="bg-brown-800 text-vanilla rounded-2xl px-5 py-4 md:px-6 md:py-5 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-cream-200 text-[10px] font-bold font-mono uppercase tracking-widest">
            <UserCheck size={11} /> Student Workspace
          </span>
          <h1 className="text-2xl md:text-3xl font-quiche font-normal leading-tight">
            Welcome, {firstName}.
          </h1>
          <p className="text-[11px] font-mono uppercase tracking-wider text-cream-200/80">
            {[
              userData?.studentId,
              userData?.department,
              userData?.yearOfStudy ? `Year ${userData.yearOfStudy}` : null,
              userData?.clubName,
            ]
              .filter(Boolean)
              .join(' • ') || 'Manage your campus registrations, saved events, and proposals'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/student/my-submissions"
            className="px-4 py-2 rounded-full bg-vanilla text-brown-800 font-bold text-[11px] uppercase tracking-wider hover:bg-cream-200 transition-colors shadow-sm"
          >
            + Submit Event Idea
          </Link>
          <Link
            to="/student/profile"
            className="px-4 py-2 rounded-full bg-white/10 text-vanilla border border-white/20 font-bold text-[11px] uppercase tracking-wider hover:bg-white/20 transition-colors"
          >
            Edit Profile
          </Link>
        </div>
      </section>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}

      {/* Live Student Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          to="/student/explore"
          className="bg-white p-3.5 rounded-xl border border-cream-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3"
        >
          <div className="p-2 rounded-lg bg-green-100 text-green-700">
            <Calendar size={18} />
          </div>
          <div>
            <p className="text-xl font-black text-brown-800 leading-none">{liveEvents.length}</p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-brown-800/60 mt-1">Live Now</p>
          </div>
        </Link>

        <Link
          to="/student/my-events"
          className="bg-white p-3.5 rounded-xl border border-cream-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3"
        >
          <div className="p-2 rounded-lg bg-cherry/10 text-cherry">
            <Ticket size={18} />
          </div>
          <div>
            <p className="text-xl font-black text-brown-800 leading-none">{registeredIds.size}</p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-brown-800/60 mt-1">My Registrations</p>
          </div>
        </Link>

        <Link
          to="/student/saved"
          className="bg-white p-3.5 rounded-xl border border-cream-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3"
        >
          <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
            <Bookmark size={18} />
          </div>
          <div>
            <p className="text-xl font-black text-brown-800 leading-none">{savedIds.size}</p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-brown-800/60 mt-1">Saved Events</p>
          </div>
        </Link>

        <Link
          to="/student/my-submissions"
          className="bg-white p-3.5 rounded-xl border border-cream-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3"
        >
          <div className="p-2 rounded-lg bg-cream-200 text-brown-800">
            <FileText size={18} />
          </div>
          <div>
            <p className="text-xl font-black text-brown-800 leading-none">{submissionCount}</p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-brown-800/60 mt-1">My Proposals</p>
          </div>
        </Link>
      </section>

      {/* Personalized Interest Matches */}
      {recommendedEvents.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-cherry" />
            <h2 className="text-lg font-bold text-brown-800">Picked for Your Interests</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {recommendedEvents.slice(0, 4).map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                isRegistered={registeredIds.has(ev.id)}
                isSaved={savedIds.has(ev.id)}
                onToggleRegister={handleToggleRegister}
                onToggleSave={handleToggleSave}
                busy={busyId === ev.id}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* Campus Schedule: Upcoming / Live Tabs + Search */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex items-center bg-white p-1 rounded-full border border-cream-200 shadow-sm self-start">
            <button
              type="button"
              onClick={() => setActiveTab('upcoming')}
              className={`px-4 py-1.5 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === 'upcoming'
                  ? 'bg-brown-800 text-vanilla'
                  : 'text-brown-800/70 hover:text-brown-800'
              }`}
            >
              Upcoming ({upcomingEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('live')}
              className={`px-4 py-1.5 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'live'
                  ? 'bg-brown-800 text-vanilla'
                  : 'text-brown-800/70 hover:text-brown-800'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${liveEvents.length > 0 ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              Live Now ({liveEvents.length})
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search title, category, venue..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-cream-200 text-brown-800 placeholder-brown-800/40 pl-9 pr-3.5 py-2 rounded-full text-xs font-medium focus:outline-none focus:border-brown-400"
            />
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brown-400" />
          </div>
        </div>

        {loading ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-xs uppercase">Loading campus events...</p>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cream-200 p-6 text-center text-sm text-brown-600 font-medium">
            {activeTab === 'live'
              ? 'No live events happening at this moment.'
              : searchTerm
              ? `No upcoming events match "${searchTerm}".`
              : 'No upcoming events published yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredEvents.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                isRegistered={registeredIds.has(ev.id)}
                isSaved={savedIds.has(ev.id)}
                onToggleRegister={handleToggleRegister}
                onToggleSave={handleToggleSave}
                busy={busyId === ev.id}
                compact
              />
            ))}
          </div>
        )}
      </section>

      {/* Quick Portal Shortcuts */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-cream-200">
        <Link to="/student/explore" className="bg-white p-3.5 rounded-xl border border-cream-200 hover:border-brown-400 transition-colors">
          <p className="text-sm font-bold text-brown-800">Explore All Events &rarr;</p>
          <p className="text-[11px] text-brown-600 mt-0.5">Filter by category and search campus events.</p>
        </Link>
        <Link to="/student/my-events" className="bg-white p-3.5 rounded-xl border border-cream-200 hover:border-brown-400 transition-colors">
          <p className="text-sm font-bold text-brown-800">Manage My Events &rarr;</p>
          <p className="text-[11px] text-brown-600 mt-0.5">View your registrations or cancel seats.</p>
        </Link>
        <Link to="/student/my-submissions" className="bg-white p-3.5 rounded-xl border border-cream-200 hover:border-brown-400 transition-colors">
          <p className="text-sm font-bold text-brown-800">Track My Proposals &rarr;</p>
          <p className="text-[11px] text-brown-600 mt-0.5">Submit club events and open/close entries.</p>
        </Link>
        <Link to="/student/feedback" className="bg-white p-3.5 rounded-xl border border-cream-200 hover:border-brown-400 transition-colors flex items-start justify-between">
          <div>
            <p className="text-sm font-bold text-brown-800">Give Feedback &rarr;</p>
            <p className="text-[11px] text-brown-600 mt-0.5">Rate events and read admin replies.</p>
          </div>
          <MessageSquare size={16} className="text-cherry shrink-0 mt-0.5" />
        </Link>
      </section>
    </div>
  );
};

export default StudentDashboard;
