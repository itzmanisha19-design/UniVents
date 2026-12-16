import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronRight, MapPin, MessageSquare, Search, Send, Star, X } from 'lucide-react';
import { adminApi } from '../services/api';

const GENERAL_KEY = '__general__';

const FeedbackManagement = () => {
  const [events, setEvents] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [responses, setResponses] = useState({});
  const [selectedKey, setSelectedKey] = useState(null);
  const [eventSearch, setEventSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [evData, fbData] = await Promise.all([
        adminApi.getEvents(),
        adminApi.getFeedback(),
      ]);
      setEvents(evData);
      setFeedbackList(fbData);
      const initial = {};
      fbData.forEach((f) => {
        initial[f.id] = f.adminResponse || '';
      });
      setResponses(initial);
    } catch (err) {
      setError(err.message || 'Failed to load feedback data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRespond = async (id) => {
    const text = (responses[id] || '').trim();
    if (!text) {
      setError('Please enter a response before sending.');
      return;
    }

    setSendingId(id);
    setError('');
    setSuccess('');
    try {
      await adminApi.respondFeedback(id, text);
      setSuccess('Response saved.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save response.');
    } finally {
      setSendingId(null);
    }
  };

  const feedbackByEventKey = useMemo(() => {
    const map = new Map();
    feedbackList.forEach((fb) => {
      const key = fb.eventId || GENERAL_KEY;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(fb);
    });
    return map;
  }, [feedbackList]);

  const generalFeedbacks = feedbackByEventKey.get(GENERAL_KEY) || [];

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        (ev.title || '').toLowerCase().includes(q) ||
        (ev.category || '').toLowerCase().includes(q) ||
        (ev.venue || '').toLowerCase().includes(q)
    );
  }, [events, eventSearch]);

  const selectedEventObj = useMemo(() => {
    if (!selectedKey || selectedKey === GENERAL_KEY) return null;
    return events.find((e) => e.id === selectedKey) || null;
  }, [selectedKey, events]);

  const selectedFeedbacks = useMemo(() => {
    if (!selectedKey) return [];
    return feedbackByEventKey.get(selectedKey) || [];
  }, [selectedKey, feedbackByEventKey]);

  const getAvgRating = (items) => {
    if (!items.length) return null;
    const sum = items.reduce((acc, item) => acc + (Number(item.rating) || 0), 0);
    return (sum / items.length).toFixed(1);
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-quiche text-brown-800">Feedback Management</h1>
          <p className="text-xs text-brown-600 mt-0.5">
            Select an event box below to view and reply to feedback submitted for that event.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={eventSearch}
            onChange={(e) => setEventSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full bg-[#FAF6F1] border border-[#D5C2B0] text-brown-800 placeholder-brown-800/45 pl-8 pr-3 py-1.5 rounded-xl text-xs focus:border-brown-400 focus:outline-none"
          />
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-brown-400" />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-100 border border-green-300 text-green-800 rounded-xl text-xs font-bold">
          {success}
        </div>
      )}

      {/* Event Selector Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold font-mono uppercase tracking-wider text-brown-800/80">
            All Events ({filteredEvents.length})
          </h2>
          {selectedKey && (
            <button
              type="button"
              onClick={() => setSelectedKey(null)}
              className="text-[11px] font-bold text-cherry hover:underline flex items-center gap-1 cursor-pointer"
            >
              <X size={12} /> Clear Selection
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-[#F3EAE0] p-6 rounded-2xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
            Loading events &amp; feedback...
          </div>
        ) : filteredEvents.length === 0 && generalFeedbacks.length === 0 ? (
          <div className="bg-[#F3EAE0] p-6 rounded-2xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
            No events found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredEvents.map((ev) => {
              const items = feedbackByEventKey.get(ev.id) || [];
              const openCount = items.filter((i) => i.status !== 'reviewed').length;
              const avg = getAvgRating(items);
              const isSelected = selectedKey === ev.id;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedKey(isSelected ? null : ev.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[#EADFD3] border-brown-800 shadow-md ring-1 ring-brown-800/30'
                      : 'bg-[#F3EAE0] border-[#D9C7B6] hover:border-brown-400/60 hover:bg-[#EDE2D6]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-brown-800 line-clamp-1">{ev.title}</h3>
                      <ChevronRight
                        size={14}
                        className={`shrink-0 mt-0.5 transition-transform ${
                          isSelected ? 'rotate-90 text-brown-800' : 'text-brown-800/40'
                        }`}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-brown-800/65">
                      <span className="px-2 py-0.5 rounded-full bg-[#EADFD3] border border-[#D5C2B0] uppercase font-bold">
                        {ev.category}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Calendar size={10} /> {ev.date || 'TBA'}
                      </span>
                    </div>
                    {ev.venue && (
                      <p className="text-[11px] text-brown-800/70 flex items-center gap-1 truncate">
                        <MapPin size={11} className="shrink-0" /> {ev.venue}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#D9C7B6]/70 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-brown-800">
                      {items.length} {items.length === 1 ? 'Feedback' : 'Feedbacks'}
                    </span>
                    <div className="flex items-center gap-2">
                      {avg && (
                        <span className="flex items-center gap-0.5 font-bold text-amber-700">
                          <Star size={11} fill="currentColor" /> {avg}
                        </span>
                      )}
                      {openCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[9px] font-bold uppercase">
                          {openCount} Open
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}

            {generalFeedbacks.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedKey(selectedKey === GENERAL_KEY ? null : GENERAL_KEY)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  selectedKey === GENERAL_KEY
                    ? 'bg-[#EADFD3] border-brown-800 shadow-md ring-1 ring-brown-800/30'
                    : 'bg-[#F3EAE0] border-[#D9C7B6] hover:border-brown-400/60 hover:bg-[#EDE2D6]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-brown-800">General Platform</h3>
                    <ChevronRight
                      size={14}
                      className={`shrink-0 mt-0.5 transition-transform ${
                        selectedKey === GENERAL_KEY ? 'rotate-90 text-brown-800' : 'text-brown-800/40'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] text-brown-800/65">Feedback not linked to a specific event</p>
                </div>

                <div className="pt-2 border-t border-[#D9C7B6]/70 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-brown-800">
                    {generalFeedbacks.length} {generalFeedbacks.length === 1 ? 'Feedback' : 'Feedbacks'}
                  </span>
                  {getAvgRating(generalFeedbacks) && (
                    <span className="flex items-center gap-0.5 font-bold text-amber-700">
                      <Star size={11} fill="currentColor" /> {getAvgRating(generalFeedbacks)}
                    </span>
                  )}
                </div>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Selected Event Feedbacks */}
      {!loading && (
        <section className="space-y-3">
          {!selectedKey ? (
            <div className="bg-[#F3EAE0] p-6 rounded-2xl border border-dashed border-[#C9B39E] text-center text-xs font-mono uppercase tracking-wider text-brown-800/65">
              Click any event box above to inspect feedbacks for that event.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#D9C7B6]">
                <div>
                  <h2 className="text-lg font-bold text-brown-800">
                    Feedbacks for:{' '}
                    <span className="text-cherry">
                      {selectedKey === GENERAL_KEY ? 'General Platform' : selectedEventObj?.title || 'Event'}
                    </span>
                  </h2>
                  <p className="text-[11px] font-mono text-brown-800/60 uppercase">
                    {selectedFeedbacks.length} {selectedFeedbacks.length === 1 ? 'response' : 'responses'}
                  </p>
                </div>
              </div>

              {selectedFeedbacks.length === 0 ? (
                <div className="bg-[#F3EAE0] p-6 rounded-2xl border border-[#D9C7B6] text-center text-xs font-mono uppercase text-brown-800/60">
                  No feedback submitted for this event yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {selectedFeedbacks.map((fb) => (
                    <div
                      key={fb.id}
                      className="bg-[#F3EAE0] p-4 rounded-2xl border border-[#D9C7B6] shadow-sm flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <MessageSquare size={14} className="text-cherry shrink-0" />
                              <h3 className="text-sm font-bold text-brown-800 truncate">{fb.subject}</h3>
                            </div>
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#EADFD3] border border-[#D5C2B0] text-brown-800">
                              Event: {fb.eventTitle || 'General Platform'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="flex items-center gap-0.5 text-xs font-bold text-amber-700">
                              <Star size={12} fill="currentColor" /> {fb.rating}/5
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                fb.status === 'reviewed'
                                  ? 'bg-green-200/70 text-green-800'
                                  : 'bg-amber-200/80 text-amber-900'
                              }`}
                            >
                              {fb.status}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-brown-800 bg-[#EADFD3]/70 border border-[#D9C7B6] rounded-xl p-2.5">
                          {fb.message}
                        </p>

                        <p className="text-[11px] font-mono text-brown-800/65">
                          From: {fb.studentName || fb.studentEmail} ({fb.studentEmail})
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#D9C7B6]/70 flex gap-2">
                        <input
                          type="text"
                          placeholder="Write admin response..."
                          value={responses[fb.id] ?? ''}
                          onChange={(e) => setResponses((prev) => ({ ...prev, [fb.id]: e.target.value }))}
                          className="flex-1 min-w-0 bg-[#FAF6F1] border border-[#D5C2B0] text-brown-800 px-3 py-1.5 rounded-xl text-xs focus:border-brown-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={sendingId === fb.id}
                          onClick={() => handleRespond(fb.id)}
                          className="px-3 py-1.5 rounded-xl bg-cherry text-vanilla font-bold text-[11px] uppercase tracking-wider hover:bg-brown-600 flex items-center gap-1 disabled:opacity-50 shrink-0 cursor-pointer"
                        >
                          <Send size={12} /> Send
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default FeedbackManagement;
