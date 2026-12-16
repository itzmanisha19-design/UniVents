import React, { useEffect, useState } from 'react';
import { Calendar, Clock, ImagePlus, Lock, MapPin, Send, Unlock } from 'lucide-react';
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
      setSuccess('Poster image uploaded.');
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

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-quiche text-brown-800">My Submissions</h1>
        <p className="text-brown-600 mt-1">Propose new campus events and track admin approval status.</p>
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
        <h2 className="text-xl font-bold text-brown-800">Submit New Event Proposal</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Title *</label>
            <input
              required
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Robotics Showdown"
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Category *</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Proposed Date *</label>
              <input
                required
                type="date"
                name="proposedDate"
                min={new Date().toISOString().split('T')[0]}
                value={form.proposedDate}
                onChange={handleChange}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Start Time *</label>
              <input
                required
                type="time"
                name="proposedTime"
                value={form.proposedTime}
                onChange={handleChange}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">End Time (Optional)</label>
              <input
                type="time"
                name="proposedEndTime"
                value={form.proposedEndTime}
                onChange={handleChange}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Proposed Venue *</label>
            <input
              required
              name="proposedVenue"
              value={form.proposedVenue}
              onChange={handleChange}
              placeholder="e.g. Seminar Hall A"
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Club Name</label>
            <input
              name="clubName"
              value={form.clubName}
              onChange={handleChange}
              placeholder="e.g. IEEE Student Branch"
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">
              Poster Image
            </label>
            <div className="space-y-2">
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-brown-400/50 bg-cream-100 hover:bg-cream-200/60 cursor-pointer text-xs font-bold uppercase tracking-wider text-brown-800 transition-colors">
                <ImagePlus size={16} className="text-cherry" />
                {uploading ? 'Uploading Photo...' : form.posterUrl ? 'Change Poster Image' : 'Upload Poster Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handlePosterUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              {form.posterUrl && (
                <img
                  src={form.posterUrl}
                  alt="Poster preview"
                  className="w-full h-36 object-cover rounded-xl border border-cream-200"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">
              Application / QR Form URL
            </label>
            <input
              type="url"
              name="registrationUrl"
              value={form.registrationUrl}
              onChange={handleChange}
              placeholder="https://forms.gle/... (Google Form / Apply Link)"
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Description *</label>
          <textarea
            required
            rows="3"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your event idea, target audience, and logistics..."
            className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3 bg-cherry text-vanilla rounded-full font-bold uppercase tracking-widest text-xs hover:bg-brown-600 transition-colors shadow-md flex items-center gap-2 disabled:opacity-50"
        >
          <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Proposal'}
        </button>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-cream-200">
        <h2 className="text-xl font-bold text-brown-800 mb-4">Submission History</h2>
        {loading ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">Loading submissions...</p>
        ) : submissions.length === 0 ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">No proposals submitted yet.</p>
        ) : (
          <div className="space-y-4">
            {submissions.map((sub) => (
              <div key={sub.id} className="p-5 rounded-2xl border border-cream-200 bg-cream-50/40 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-brown-800">{sub.title}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      sub.status === 'approved' ? 'bg-green-100 text-green-700' :
                      sub.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {sub.status}
                    </span>
                    {sub.status === 'approved' && sub.registrationClosed && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gray-200 text-gray-800">
                        Entries Closed
                      </span>
                    )}
                  </div>
                  {sub.status === 'approved' && sub.approvedEventId && (
                    <button
                      type="button"
                      onClick={() => handleToggleRegistration(sub)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5 ${
                        sub.registrationClosed
                          ? 'bg-green-50 text-green-700 hover:bg-green-100'
                          : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      {sub.registrationClosed ? <><Unlock size={13} /> Reopen Participants</> : <><Lock size={13} /> Close Participants</>}
                    </button>
                  )}
                </div>
                <p className="text-sm text-brown-600">{sub.description}</p>
                <div className="flex flex-wrap gap-4 text-xs font-mono text-brown-800/70">
                  <span className="flex items-center gap-1"><Calendar size={14} /> {sub.proposedDate}</span>
                  <span className="flex items-center gap-1"><Clock size={14} /> {formatEventTimeRange(sub.proposedTime, sub.proposedEndTime)}</span>
                  <span className="flex items-center gap-1"><MapPin size={14} /> {sub.proposedVenue}</span>
                  {sub.clubName && <span>Club: {sub.clubName}</span>}
                </div>
                {sub.adminRemarks && (
                  <p className="text-xs bg-white p-3 rounded-xl border border-cream-200 text-brown-800">
                    <strong>Admin Remarks:</strong> {sub.adminRemarks}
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

export default MySubmissions;
