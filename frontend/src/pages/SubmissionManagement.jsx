import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle, Clock, ExternalLink, MapPin, User, XCircle } from 'lucide-react';
import { adminApi } from '../services/api';
import { formatEventTimeRange, safeExternalUrl } from '../utils/format';

const SubmissionManagement = () => {
  const [submissions, setSubmissions] = useState([]);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [remarksMap, setRemarksMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [subs, allEvents] = await Promise.all([
        adminApi.getSubmissions(),
        adminApi.getEvents(),
      ]);
      setSubmissions(subs);
      setPendingEvents(allEvents.filter((ev) => ev.status !== 'approved'));

      const initialRemarks = {};
      subs.forEach((s) => {
        initialRemarks[s.id] = s.adminRemarks || '';
      });
      setRemarksMap(initialRemarks);
    } catch (err) {
      setError(err.message || 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReviewSubmission = async (id, status) => {
    setProcessingId(id);
    setError('');
    setSuccess('');
    try {
      await adminApi.reviewSubmission(id, status, (remarksMap[id] || '').trim());
      setSuccess(`Student proposal marked ${status}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to review submission.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReviewEvent = async (ev, status) => {
    setProcessingId(ev.id);
    setError('');
    setSuccess('');
    try {
      await adminApi.updateEvent(ev.id, {
        title: ev.title,
        description: ev.description,
        category: ev.category,
        venue: ev.venue,
        date: ev.date,
        startTime: ev.startTime || null,
        endTime: ev.endTime || null,
        posterUrl: ev.posterUrl || null,
        registrationUrl: ev.registrationUrl || null,
        featured: Boolean(ev.featured),
        registrationClosed: Boolean(ev.registrationClosed),
        capacity: ev.capacity ?? null,
        status,
      });
      setSuccess(`Event "${ev.title}" marked ${status}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update event status.');
    } finally {
      setProcessingId(null);
    }
  };

  const pendingSubmissions = submissions.filter((s) => s.status === 'pending');
  const reviewedSubmissions = submissions.filter((s) => s.status !== 'pending');
  const displayedSubmissions = activeTab === 'pending' ? pendingSubmissions : reviewedSubmissions;

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-quiche text-brown-800">Submissions &amp; Approvals</h1>
          <p className="text-xs text-brown-600 mt-0.5">
            Review pending events and student proposals. Approving publishes them directly to the Home page.
          </p>
        </div>

        <div className="inline-flex items-center bg-[#F3EAE0] p-1 rounded-full border border-[#D9C7B6] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider cursor-pointer transition-colors ${
              activeTab === 'pending'
                ? 'bg-brown-800 text-vanilla'
                : 'text-brown-800/70 hover:text-brown-800'
            }`}
          >
            Pending ({pendingSubmissions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviewed')}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider cursor-pointer transition-colors ${
              activeTab === 'reviewed'
                ? 'bg-brown-800 text-vanilla'
                : 'text-brown-800/70 hover:text-brown-800'
            }`}
          >
            Reviewed ({reviewedSubmissions.length})
          </button>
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

      {/* Section 1: Student Event Proposals */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brown-800">
            {activeTab === 'pending' ? 'Pending Student Proposals' : 'Reviewed Student Proposals'}
          </h2>
          <span className="bg-[#F3EAE0] border border-[#D9C7B6] text-brown-800 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono uppercase">
            {displayedSubmissions.length}
          </span>
        </div>

        {loading ? (
          <div className="bg-[#F3EAE0] p-6 rounded-2xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
            Loading proposals...
          </div>
        ) : displayedSubmissions.length === 0 ? (
          <div className="bg-[#F3EAE0] p-4 rounded-xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
            {activeTab === 'pending'
              ? 'No pending student proposals.'
              : 'No reviewed proposals yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {displayedSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-[#F3EAE0] p-4 rounded-2xl border border-[#D9C7B6] shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-sm font-bold text-brown-800 truncate">{sub.title}</h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-brown-800 text-vanilla">
                          {sub.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            sub.status === 'approved'
                              ? 'bg-green-200/70 text-green-800'
                              : sub.status === 'rejected'
                              ? 'bg-red-200/70 text-red-800'
                              : 'bg-amber-200/80 text-amber-900'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </div>
                    </div>

                    {sub.posterUrl && (
                      <img
                        src={sub.posterUrl}
                        alt={sub.title}
                        className="w-16 h-12 object-cover rounded-lg border border-[#D5C2B0] shrink-0"
                      />
                    )}
                  </div>

                  <p className="text-xs text-brown-800/85 line-clamp-2">{sub.description}</p>

                  <div className="bg-[#EADFD3]/70 border border-[#D9C7B6] rounded-xl p-2 text-[11px] font-mono text-brown-800/80 space-y-1">
                    <div className="flex items-center gap-1 truncate">
                      <User size={11} className="shrink-0" /> {sub.studentName || sub.studentEmail}
                    </div>
                    <div className="flex flex-wrap gap-x-2.5 gap-y-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar size={11} /> {sub.proposedDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {formatEventTimeRange(sub.proposedTime, sub.proposedEndTime)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin size={11} className="shrink-0" /> {sub.proposedVenue}
                      </span>
                      {sub.clubName && <span className="truncate">Club: {sub.clubName}</span>}
                      {safeExternalUrl(sub.registrationUrl) && (
                        <a
                          href={safeExternalUrl(sub.registrationUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-cherry hover:underline font-bold"
                        >
                          <ExternalLink size={11} /> Form URL
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {sub.status === 'pending' ? (
                  <div className="pt-2 border-t border-[#D9C7B6]/70 space-y-2">
                    <input
                      type="text"
                      placeholder="Admin remarks (optional)..."
                      value={remarksMap[sub.id] ?? ''}
                      onChange={(e) => setRemarksMap((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                      className="w-full bg-[#FAF6F1] border border-[#D5C2B0] text-brown-800 px-3 py-1.5 rounded-xl text-xs focus:border-brown-400 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={processingId === sub.id}
                        onClick={() => handleReviewSubmission(sub.id, 'APPROVED')}
                        className="flex-1 py-1.5 rounded-lg bg-green-600 text-white font-bold text-[11px] uppercase tracking-wider hover:bg-green-700 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle size={13} /> Approve
                      </button>
                      <button
                        type="button"
                        disabled={processingId === sub.id}
                        onClick={() => handleReviewSubmission(sub.id, 'REJECTED')}
                        className="flex-1 py-1.5 rounded-lg bg-red-600 text-white font-bold text-[11px] uppercase tracking-wider hover:bg-red-700 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                      >
                        <XCircle size={13} /> Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  sub.adminRemarks && (
                    <p className="pt-2 border-t border-[#D9C7B6]/70 text-[11px] text-brown-800/80">
                      <strong>Remarks:</strong> {sub.adminRemarks}
                    </p>
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Pending / Rejected Events */}
      <section className="space-y-3 pt-2 border-t border-[#D9C7B6]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brown-800">Events Awaiting Approval</h2>
          <span className="bg-[#F3EAE0] border border-[#D9C7B6] text-brown-800 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono uppercase">
            {pendingEvents.length}
          </span>
        </div>

        {loading ? (
          <div className="bg-[#F3EAE0] p-5 rounded-2xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
            Loading...
          </div>
        ) : pendingEvents.length === 0 ? (
          <div className="bg-[#F3EAE0] py-3.5 px-4 rounded-xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
            No pending or unapproved events.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {pendingEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-[#F3EAE0] p-4 rounded-2xl border border-[#D9C7B6] shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-sm font-bold text-brown-800 truncate">{ev.title}</h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-brown-800 text-vanilla">
                          {ev.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            ev.status === 'rejected'
                              ? 'bg-red-200/70 text-red-800'
                              : 'bg-amber-200/80 text-amber-900'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                    </div>
                    {ev.posterUrl && (
                      <img
                        src={ev.posterUrl}
                        alt={ev.title}
                        className="w-16 h-12 object-cover rounded-lg border border-[#D5C2B0] shrink-0"
                      />
                    )}
                  </div>

                  <p className="text-xs text-brown-800/85 line-clamp-2">{ev.description}</p>

                  <div className="bg-[#EADFD3]/70 border border-[#D9C7B6] rounded-xl p-2 text-[11px] font-mono text-brown-800/80 space-y-0.5">
                    <div className="flex flex-wrap gap-x-2.5">
                      <span className="flex items-center gap-1"><Calendar size={11} /> {ev.date}</span>
                      <span className="flex items-center gap-1"><Clock size={11} /> {formatEventTimeRange(ev.startTime, ev.endTime)}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5">
                      <span className="flex items-center gap-1 truncate"><MapPin size={11} /> {ev.venue}</span>
                      {safeExternalUrl(ev.registrationUrl) && (
                        <a
                          href={safeExternalUrl(ev.registrationUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-cherry hover:underline font-bold"
                        >
                          <ExternalLink size={11} /> Form URL
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-[#D9C7B6]/70">
                  <button
                    type="button"
                    disabled={processingId === ev.id}
                    onClick={() => handleReviewEvent(ev, 'APPROVED')}
                    className="flex-1 py-1.5 rounded-lg bg-green-600 text-white font-bold text-[11px] uppercase tracking-wider hover:bg-green-700 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle size={13} /> Approve
                  </button>
                  {ev.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={processingId === ev.id}
                      onClick={() => handleReviewEvent(ev, 'REJECTED')}
                      className="flex-1 py-1.5 rounded-lg bg-red-600 text-white font-bold text-[11px] uppercase tracking-wider hover:bg-red-700 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle size={13} /> Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SubmissionManagement;
