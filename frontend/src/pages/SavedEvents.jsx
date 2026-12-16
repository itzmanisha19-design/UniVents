import React, { useEffect, useState } from 'react';
import { studentApi } from '../services/api';
import EventCard from '../components/EventCard';

const SavedEvents = () => {
  const [savedEvents, setSavedEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const loadSaved = async () => {
    try {
      setError('');
      const [saved, regs] = await Promise.all([
        studentApi.getSavedEvents(),
        studentApi.getRegistrations(),
      ]);
      setSavedEvents(saved);
      setRegisteredIds(new Set(regs.map((r) => r.eventId)));
    } catch (err) {
      setError(err.message || 'Failed to load saved events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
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
      await loadSaved();
    } catch (err) {
      setError(err.message || 'Failed to update registration.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUnsave = async (eventId) => {
    setBusyId(eventId);
    setError('');
    try {
      await studentApi.unsaveEvent(eventId);
      await loadSaved();
    } catch (err) {
      setError(err.message || 'Failed to remove saved event.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-quiche text-brown-800">Saved Events</h1>
        <p className="text-xs text-brown-600 mt-0.5">Your bookmarked campus events.</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-center py-8 text-brown-800/60 font-mono text-xs uppercase">Loading saved events...</p>
      ) : savedEvents.length === 0 ? (
        <div className="bg-white p-6 rounded-2xl border border-cream-200 text-center text-sm text-brown-600 font-medium">
          You have not saved any events yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {savedEvents.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              isSaved
              isRegistered={registeredIds.has(ev.id)}
              onToggleRegister={handleToggleRegister}
              onToggleSave={handleUnsave}
              busy={busyId === ev.id}
              compact
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedEvents;

