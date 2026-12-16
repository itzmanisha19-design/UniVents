import React, { useEffect, useState } from 'react';
import { Calendar, Clock, ImagePlus, Lock, MapPin, MessageSquare, Send, Star, Unlock, Users, X } from 'lucide-react';
import { filesApi, studentApi } from '../services/api';
import { EVENT_CATEGORIES } from '../constants/options';
import { formatEventTimeRange } from '../utils/format';

const EMPTY_SUBMISSION = {
  title: '',
  description: '',
  category: 'Technical',
  proposedDate: '',
  proposedTime: '',
  proposedEndTime: '',
  proposedVenue: '',
  posterUrl: '',
  registrationUrl: '',
  clubName: '',
};

const MySubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [form, setForm] = useState(EMPTY_SUBMISSION);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [participantsModal, setParticipantsModal] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  const [feedbackModal, setFeedbackModal] = useState(null);
  const [eventFeedbacks, setEventFeedbacks] = useState([]);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const loadSubmissions = async () => {
    try {
      setError('');
      const data = await studentApi.getSubmissions();
      setSubmissions(data);
    } catch (err) {
      setError(err.message || 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePosterUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setSuccess('');
    try {
      const res = await filesApi.uploadPoster(file);
      setForm((prev) => ({ ...prev, posterUrl: res.url }));
      setSuccess('Poster image uploaded! Complete details below and click Submit Proposal.');
    } catch (err) {
      setError(err.message || 'Failed to upload poster image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await studentApi.createSubmission({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        proposedDate: form.proposedDate,
        proposedTime: form.proposedTime.trim(),
        proposedEndTime: form.proposedEndTime.trim() || null,
        proposedVenue: form.proposedVenue.trim(),
        posterUrl: form.posterUrl.trim() || null,
        registrationUrl: form.registrationUrl.trim() || null,
        clubName: form.clubName.trim() || null,
      });
      setForm(EMPTY_SUBMISSION);
      setSuccess('Event proposal submitted for admin approval.');
      await loadSubmissions();
    } catch (err) {
      setError(err.message || 'Failed to submit proposal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleRegistration = async (sub) => {
    setError('');
    setSuccess('');
    try {
      const nextClosed = !sub.registrationClosed;
      await studentApi.setSubmissionRegistrationStatus(sub.id, nextClosed);
      setSuccess(nextClosed ? `Closed participant entry for "${sub.title}".` : `Reopened participant entry for "${sub.title}".`);
      await loadSubmissions();
    } catch (err) {
      setError(err.message || 'Failed to update registration status.');
    }
  };

  const handleOpenParticipants = async (sub) => {
    setParticipantsModal(sub);
    setParticipants([]);
    setLoadingParticipants(true);
    try {
      const list = await studentApi.getSubmissionParticipants(sub.id);
      setParticipants(list);
    } catch (err) {
      setError(err.message || 'Failed to load participants.');
    } finally {
      setLoadingParticipants(false);
    }
  };

  const handleOpenFeedback = async (sub) => {
    setFeedbackModal(sub);
    setEventFeedbacks([]);
    setLoadingFeedback(true);
    try {
      const list = await studentApi.getSubmissionFeedback(sub.id);
      setEventFeedbacks(list);
    } catch (err) {
      setError(err.message || 'Failed to load event feedbacks.');
    } finally {
      setLoadingFeedback(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-quiche text-brown-800">My Submissions</h1>
        <p className="text-xs text-brown-600 mt-0.5">Propose new campus events, track approvals, and view registered participants.</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs font-bold">
          {success}
        </div>
      )}

      {/* Balanced Proposal Form */}
      <form onSubmit={handleSubmit} className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-cream-200 space-y-4">
        <h2 className="text-lg font-bold text-brown-800">Submit New Event Proposal</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Title *</label>
            <input
              required
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Robotics Showdown"
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Category *</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Proposed Venue *</label>
            <input
              required
              name="proposedVenue"
              value={form.proposedVenue}
              onChange={handleChange}
              placeholder="e.g. Seminar Hall A"
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Proposed Date *</label>
            <input
              required
              type="date"
              name="proposedDate"
              min={new Date().toISOString().split('T')[0]}
              value={form.proposedDate}
              onChange={handleChange}
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Start Time *</label>
            <input
              required
              type="time"
              name="proposedTime"
              value={form.proposedTime}
              onChange={handleChange}
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">End Time (Optional)</label>
            <input
              type="time"
              name="proposedEndTime"
              value={form.proposedEndTime}
              onChange={handleChange}
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Club Name</label>
            <input
              name="clubName"
              value={form.clubName}
              onChange={handleChange}
              placeholder="e.g. IEEE Student Branch"
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Apply / QR Form URL</label>
            <input
              type="url"
              name="registrationUrl"
              value={form.registrationUrl}
              onChange={handleChange}
              placeholder="https://forms.gle/..."
              className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Poster Image</label>
            <label className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-dashed border-brown-400/50 bg-cream-100 hover:bg-cream-200/60 cursor-pointer text-xs font-bold uppercase tracking-wider text-brown-800 transition-colors">
              <ImagePlus size={15} className="text-cherry" />
              {uploading ? 'Uploading...' : form.posterUrl ? 'Change Poster' : 'Upload Poster'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handlePosterUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {form.posterUrl && (
          <img
            src={form.posterUrl}
            alt="Poster preview"
            className="w-44 h-28 object-cover rounded-xl border border-cream-200"
          />
        )}

        <div>
          <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Description *</label>
          <textarea
            required
            rows="3"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your event idea, target audience, and logistics..."
            className="w-full bg-cream-100 border border-cream-200 text-brown-800 px-3.5 py-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-7 py-2.5 bg-cherry text-vanilla rounded-full font-bold uppercase tracking-wider text-xs hover:bg-brown-600 transition-colors shadow-sm inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Proposal'}
        </button>
      </form>

      {/* Submission History in Compact Square Boxes */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-brown-800">Submission History</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-cream-200 text-[11px] font-mono font-bold text-brown-800">
            {submissions.length}
          </span>
        </div>

        {loading ? (
          <div className="bg-white p-6 rounded-2xl border border-cream-200 text-center text-brown-800/60 font-mono text-xs uppercase">
            Loading submissions...
          </div>
        ) : submissions.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-cream-200 text-center text-brown-800/60 font-mono text-xs uppercase">
            No proposals submitted yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white p-4 rounded-2xl border border-cream-200 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-sm font-bold text-brown-800 truncate">{sub.title}</h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            sub.status === 'approved'
                              ? 'bg-green-100 text-green-700'
                              : sub.status === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {sub.status}
                        </span>
                        {sub.status === 'approved' && (
                          <>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-cream-100 text-brown-800 border border-cream-200 flex items-center gap-1">
                              <Users size={10} /> {sub.registrationCount ?? 0} Registered
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                              <MessageSquare size={10} /> {sub.feedbackCount ?? 0} Feedback
                            </span>
                          </>
                        )}
                        {sub.status === 'approved' && sub.registrationClosed && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-gray-200 text-gray-800">
                            Closed
                          </span>
                        )}
                      </div>
                    </div>

                    {sub.posterUrl && (
                      <img
                        src={sub.posterUrl}
                        alt={sub.title}
                        className="w-14 h-12 object-cover rounded-lg border border-cream-200 shrink-0"
                      />
                    )}
                  </div>

                  <p className="text-xs text-brown-600 line-clamp-2">{sub.description}</p>

                  <div className="bg-cream-100/70 border border-cream-200 rounded-xl p-2 text-[11px] font-mono text-brown-800/75 space-y-0.5">
                    <div className="flex items-center gap-1">
                      <Calendar size={11} /> {sub.proposedDate} • <Clock size={11} /> {formatEventTimeRange(sub.proposedTime, sub.proposedEndTime)}
                    </div>
                    <div className="flex items-center gap-1 truncate">
                      <MapPin size={11} className="shrink-0" /> {sub.proposedVenue}
                    </div>
                    {sub.clubName && <div className="truncate">Club: {sub.clubName}</div>}
                  </div>

                  {sub.adminRemarks && (
                    <p className="text-[11px] bg-cream-100 p-2 rounded-lg border border-cream-200 text-brown-800">
                      <strong>Remarks:</strong> {sub.adminRemarks}
                    </p>
                  )}
                </div>

                {sub.status === 'approved' && sub.approvedEventId && (
                  <div className="pt-2 border-t border-cream-200 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenParticipants(sub)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-brown-800 text-vanilla font-bold text-[10px] uppercase tracking-wider hover:bg-brown-600 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Users size={12} /> Students ({sub.registrationCount ?? 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenFeedback(sub)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-cherry text-vanilla font-bold text-[10px] uppercase tracking-wider hover:bg-brown-600 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <MessageSquare size={12} /> Feedback ({sub.feedbackCount ?? 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleRegistration(sub)}
                      className={`py-1.5 px-2.5 rounded-lg font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer ${
                        sub.registrationClosed
                          ? 'bg-green-50 text-green-700 hover:bg-green-100'
                          : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      {sub.registrationClosed ? <><Unlock size={12} /> Reopen</> : <><Lock size={12} /> Close</>}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Registered Participants Summary Modal */}
      {participantsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setParticipantsModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl border border-cream-200 space-y-4 max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-cream-200 pb-3">
              <div>
                <h3 className="text-lg font-bold text-brown-800">
                  Registered Students — {participantsModal.title}
                </h3>
                <p className="text-xs font-mono text-brown-800/65">
                  Total Registered: {participants.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setParticipantsModal(null)}
                className="p-1.5 rounded-full hover:bg-cream-100 text-brown-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              {loadingParticipants ? (
                <p className="text-center py-8 text-xs font-mono text-brown-800/60 uppercase">
                  Loading registered students...
                </p>
              ) : participants.length === 0 ? (
                <p className="text-center py-8 text-xs font-mono text-brown-800/60 uppercase">
                  No students have registered for this event yet.
                </p>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-cream-200 text-[10px] font-mono uppercase text-brown-800/65">
                      <th className="py-2 px-2">#</th>
                      <th className="py-2 px-2">Reg No</th>
                      <th className="py-2 px-2">Name</th>
                      <th className="py-2 px-2">Branch</th>
                      <th className="py-2 px-2">Year / Sec</th>
                      <th className="py-2 px-2">Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.map((p, idx) => (
                      <tr key={p.studentId || idx} className="border-b border-cream-100 hover:bg-cream-100/50">
                        <td className="py-2 px-2 font-mono text-brown-800/70">{idx + 1}</td>
                        <td className="py-2 px-2 font-mono font-bold text-brown-800">{p.regNo || '-'}</td>
                        <td className="py-2 px-2 font-semibold text-brown-800">{p.fullName || '-'}</td>
                        <td className="py-2 px-2 uppercase">{p.department || '-'}</td>
                        <td className="py-2 px-2 font-mono">
                          {p.yearOfStudy ? `Yr ${p.yearOfStudy}` : '-'}
                          {p.section ? ` • ${p.section}` : ''}
                        </td>
                        <td className="py-2 px-2 font-mono">{p.phone || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Event Creator Feedback Modal */}
      {feedbackModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFeedbackModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl border border-cream-200 space-y-4 max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-cream-200 pb-3">
              <div>
                <h3 className="text-lg font-bold text-brown-800">
                  Event Feedback — {feedbackModal.title}
                </h3>
                <p className="text-xs font-mono text-brown-800/65">
                  {eventFeedbacks.length} {eventFeedbacks.length === 1 ? 'review' : 'reviews'}
                  {eventFeedbacks.length > 0 &&
                    ` • Avg Rating: ${(
                      eventFeedbacks.reduce((sum, f) => sum + (Number(f.rating) || 0), 0) /
                      eventFeedbacks.length
                    ).toFixed(1)}/5`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackModal(null)}
                className="p-1.5 rounded-full hover:bg-cream-100 text-brown-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 space-y-3">
              {loadingFeedback ? (
                <p className="text-center py-8 text-xs font-mono text-brown-800/60 uppercase">
                  Loading feedbacks...
                </p>
              ) : eventFeedbacks.length === 0 ? (
                <p className="text-center py-8 text-xs font-mono text-brown-800/60 uppercase">
                  No student feedback submitted for this event yet.
                </p>
              ) : (
                eventFeedbacks.map((fb) => (
                  <div key={fb.id} className="p-3.5 rounded-xl border border-cream-200 bg-cream-100/50 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-brown-800">{fb.subject}</h4>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-0.5 text-xs font-bold text-amber-600">
                          <Star size={12} fill="currentColor" /> {fb.rating}/5
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            fb.status === 'reviewed'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {fb.status}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-brown-700">{fb.message}</p>
                    <p className="text-[11px] font-mono text-brown-800/60">
                      From: {fb.studentName || fb.studentEmail} ({fb.studentEmail})
                    </p>
                    {fb.adminResponse && (
                      <p className="text-[11px] bg-white p-2 rounded-lg border border-cream-200 text-brown-800">
                        <strong>Admin Response:</strong> {fb.adminResponse}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MySubmissions;
