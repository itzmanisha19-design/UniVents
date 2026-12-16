import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, XCircle } from 'lucide-react';
import { studentApi } from '../services/api';
import { formatEventTimeRange } from '../utils/format';

const MyEvents = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const loadRegistrations = async () => {
    try {
      setError('');
      const data = await studentApi.getRegistrations();
      setRegistrations(data);
    } catch (err) {
      setError(err.message || 'Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const handleUnregister = async (eventId) => {
    setBusyId(eventId);
    setError('');
    try {
      await studentApi.unregisterEvent(eventId);
      await loadRegistrations();
    } catch (err) {
      setError(err.message || 'Failed to cancel registration.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-quiche text-brown-800">My Events</h1>
        <p className="text-brown-600 mt-1">Events you are registered for in UniVents.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-bold">
          {error}
        </div>
      )}

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-cream-200">
        {loading ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">Loading registrations...</p>
        ) : registrations.length === 0 ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">You have not registered for any events yet.</p>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => (
              <div key={reg.id} className="p-5 rounded-2xl border border-cream-200 bg-cream-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-brown-800">{reg.event?.title}</h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-green-100 text-green-700">
                      {reg.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brown-800 text-vanilla">
                      {reg.event?.category}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs font-mono text-brown-800/70">
                    <span className="flex items-center gap-1"><Calendar size={14} /> {reg.event?.date}</span>
                    <span className="flex items-center gap-1"><Clock size={14} /> {formatEventTimeRange(reg.event?.startTime, reg.event?.endTime)}</span>
                    <span className="flex items-center gap-1"><MapPin size={14} /> {reg.event?.venue}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busyId === reg.eventId}
                  onClick={() => handleUnregister(reg.eventId)}
                  className="px-4 py-2 rounded-xl bg-red-50 text-red-700 font-bold text-xs uppercase tracking-wider hover:bg-red-100 flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <XCircle size={14} /> Cancel Registration
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEvents;
