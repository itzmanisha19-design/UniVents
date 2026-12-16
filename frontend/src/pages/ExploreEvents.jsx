import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { eventsApi, studentApi } from '../services/api';
import { EVENT_CATEGORIES } from '../constants/options';
import EventCard from '../components/EventCard';

const ExploreEvents = () => {
  const [events, setEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [savedIds, setSavedIds] = useState(new Set());
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const loadData = async (cat = category, q = search) => {
    try {
      setError('');
      const [evList, regs, saved] = await Promise.all([
        eventsApi.listApproved({ category: cat || undefined, search: q || undefined }),
        studentApi.getRegistrations(),
        studentApi.getSavedEvents(),
      ]);
      setEvents(evList);
      setRegisteredIds(new Set(regs.map((r) => r.eventId)));
      setSavedIds(new Set(saved.map((e) => e.id)));
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData(category, search);
  };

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-quiche text-brown-800">Explore Events</h1>
          <p className="text-xs text-brown-600 mt-0.5">Browse, bookmark, and register for approved campus events.</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full bg-white border border-cream-200 text-brown-800 pl-9 pr-3.5 py-2 rounded-full text-xs focus:border-brown-400 focus:outline-none"
          />
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brown-400" />
        </form>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
            category === ''
              ? 'bg-brown-800 text-vanilla border-brown-800'
              : 'bg-white text-brown-800 border-cream-200 hover:border-brown-400'
          }`}
        >
          All
        </button>
        {EVENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
              category === cat
                ? 'bg-brown-800 text-vanilla border-brown-800'
                : 'bg-white text-brown-800 border-cream-200 hover:border-brown-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-center py-8 text-brown-800/60 font-mono text-xs uppercase">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="bg-white p-6 rounded-2xl border border-cream-200 text-center text-sm text-brown-600 font-medium">
          No approved events match your filters yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {events.map((ev) => (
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
    </div>
  );
};

export default ExploreEvents;
