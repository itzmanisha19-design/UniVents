import React, { useEffect, useState } from 'react';
import { Lock, Send, Star } from 'lucide-react';
import { studentApi } from '../services/api';

const Feedback = () => {
  const [events, setEvents] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [eventId, setEventId] = useState('');
  const [rating, setRating] = useState(5);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [evList, myFb] = await Promise.all([
        studentApi.getFeedbackEligibleEvents().catch(() => []),
        studentApi.getFeedback(),
      ]);
      setEvents(evList);
      setFeedbackList(myFb);
    } catch (err) {
      setError(err.message || 'Failed to load feedback data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await studentApi.submitFeedback({
        eventId: eventId || null,
        rating: Number(rating),
        subject: subject.trim(),
        message: message.trim(),
      });
      setEventId('');
      setRating(5);
      setSubject('');
      setMessage('');
      setSuccess('Feedback submitted to database.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-quiche text-brown-800">Feedback</h1>
        <p className="text-brown-600 mt-1">Share ratings and feedback for campus events or the platform.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-bold">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-2xl text-sm font-bold">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-cream-200 space-y-5">
        <h2 className="text-xl font-bold text-brown-800">Submit Feedback</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">
              Completed Event (Optional)
            </label>
            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
            >
              <option value="">General Platform Feedback</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.date})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-brown-800/65 mt-1.5 flex items-center gap-1">
              <Lock size={11} className="shrink-0" />
              {events.length === 0
                ? 'No finished events yet — event feedback opens only after an event is over.'
                : 'Only events that have already ended are open for event feedback.'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Rating (1–5) *</label>
            <div className="flex items-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`p-2 rounded-xl border transition-colors ${
                    star <= rating
                      ? 'bg-amber-50 border-amber-300 text-amber-500'
                      : 'bg-cream-100 border-cream-200 text-brown-400'
                  }`}
                >
                  <Star size={18} fill={star <= rating ? 'currentColor' : 'none'} />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-brown-800">{rating}/5</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Subject *</label>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Great venue and organization"
            className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Message *</label>
          <textarea
            required
            rows="3"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your feedback..."
            className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3 bg-cherry text-vanilla rounded-full font-bold uppercase tracking-widest text-xs hover:bg-brown-600 transition-colors shadow-md flex items-center gap-2 disabled:opacity-50"
        >
          <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-cream-200">
        <h2 className="text-xl font-bold text-brown-800 mb-4">My Submitted Feedback</h2>
        {loading ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">Loading feedback...</p>
        ) : feedbackList.length === 0 ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">No feedback submitted yet.</p>
        ) : (
          <div className="space-y-4">
            {feedbackList.map((fb) => (
              <div key={fb.id} className="p-5 rounded-2xl border border-cream-200 bg-cream-50/40 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-brown-800">{fb.subject}</h3>
                    {fb.eventTitle && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cream-200 text-brown-800">
                        {fb.eventTitle}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-amber-600 flex items-center gap-1">
                      <Star size={14} fill="currentColor" /> {fb.rating}/5
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      fb.status === 'reviewed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {fb.status}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-brown-700">{fb.message}</p>
                {fb.adminResponse && (
                  <p className="text-xs bg-white p-3 rounded-xl border border-cream-200 text-brown-800">
                    <strong>Admin Response:</strong> {fb.adminResponse}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Feedback;
