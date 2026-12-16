import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Edit2, ExternalLink, ImagePlus, Lock, MapPin, Plus, Star, Trash2, Unlock, Users } from 'lucide-react';
import { adminApi, filesApi } from '../services/api';
import { EVENT_CATEGORIES } from '../constants/options';
import { formatEventTimeRange, isEventEnded, safeExternalUrl } from '../utils/format';

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Technical',
  venue: '',
  date: '',
  startTime: '',
  endTime: '',
  posterUrl: '',
  registrationUrl: '',
  capacity: '',
  featured: false,
  registrationClosed: false,
  status: 'APPROVED',
};

const EventManagement = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadEvents = async () => {
    try {
      setError('');
      const data = await adminApi.getEvents();
      setEvents(data);
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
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

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      venue: form.venue.trim(),
      date: form.date,
      startTime: form.startTime.trim(),
      endTime: form.endTime.trim() || null,
      posterUrl: form.posterUrl.trim() || null,
      registrationUrl: form.registrationUrl.trim() || null,
      capacity: form.capacity ? Number(form.capacity) : null,
      featured: Boolean(form.featured),
      registrationClosed: Boolean(form.registrationClosed),
      status: form.status,
    };

    try {
      if (editingId) {
        await adminApi.updateEvent(editingId, payload);
        setSuccess('Event updated in database.');
      } else {
        await adminApi.createEvent(payload);
        setSuccess('Event created in database.');
      }
      resetForm();
      await loadEvents();
    } catch (err) {
      setError(err.message || 'Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (ev) => {
    setEditingId(ev.id);
    setError('');
    setSuccess('');
    setForm({
      title: ev.title || '',
      description: ev.description || '',
      category: ev.category || 'Technical',
      venue: ev.venue || '',
      date: ev.date || '',
      startTime: ev.startTime || '',
      endTime: ev.endTime || '',
      posterUrl: ev.posterUrl || '',
      registrationUrl: ev.registrationUrl || '',
      capacity: ev.capacity ?? '',
      featured: Boolean(ev.featured),
      registrationClosed: Boolean(ev.registrationClosed),
      status: (ev.status || 'approved').toUpperCase(),
    });
  };

  const handleDelete = async (id) => {
    setError('');
    setSuccess('');
    try {
      await adminApi.deleteEvent(id);
      if (editingId === id) resetForm();
      setSuccess('Event deleted from database.');
      await loadEvents();
    } catch (err) {
      setError(err.message || 'Failed to delete event.');
    }
  };

  const handleToggleRegistration = async (ev) => {
    setError('');
    setSuccess('');
    try {
      const nextClosed = !ev.registrationClosed;
      await adminApi.setRegistrationStatus(ev.id, nextClosed);
      setSuccess(nextClosed ? `Closed participant entry for "${ev.title}".` : `Reopened participant entry for "${ev.title}".`);
      await loadEvents();
    } catch (err) {
      setError(err.message || 'Failed to update registration status.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-quiche text-brown-800">Event Management</h1>
        <p className="text-brown-600 mt-1">Create, edit, feature, or remove events stored in Supabase.</p>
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

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-cream-200 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-brown-800 flex items-center gap-2">
            <Plus size={20} className="text-cherry" />
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold uppercase tracking-wider text-brown-600 hover:text-brown-800"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Title *</label>
            <input
              required
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. TechNova 2026"
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Category *</label>
            <select
              required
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

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Venue *</label>
            <input
              required
              name="venue"
              value={form.venue}
              onChange={handleChange}
              placeholder="e.g. Main Auditorium"
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Event Date *</label>
              <input
                required
                type="date"
                name="date"
                min={new Date().toISOString().split('T')[0]}
                value={form.date}
                onChange={handleChange}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Start Time *</label>
              <input
                required
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">End Time (Optional)</label>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">
              Poster Image (Displayed on Home Page)
            </label>
            <div className="space-y-2">
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-brown-400/50 bg-cream-100 hover:bg-cream-200/60 cursor-pointer text-xs font-bold uppercase tracking-wider text-brown-800 transition-colors">
                <ImagePlus size={16} className="text-cherry" />
                {uploading ? 'Uploading Photo...' : form.posterUrl ? 'Change Poster Image' : 'Upload Event Poster Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handlePosterUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              {form.posterUrl && (
                <div className="relative">
                  <img
                    src={form.posterUrl}
                    alt="Poster preview"
                    className="w-full h-36 object-cover rounded-xl border border-cream-200"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, posterUrl: '' }))}
                    className="mt-1 text-[11px] font-bold uppercase tracking-wider text-red-600 hover:text-red-700"
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">
              Application / QR Form URL (Opened on Click)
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Capacity</label>
              <input
                type="number"
                min="1"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="Unlimited"
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Status *</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              >
                <option value="APPROVED">APPROVED</option>
                <option value="PENDING">PENDING</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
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
            placeholder="Describe the event schedule, eligibility, and highlights..."
            className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none resize-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={handleChange}
                className="w-5 h-5 accent-cherry rounded"
              />
              <span className="text-sm font-bold text-brown-800 flex items-center gap-1.5">
                <Star size={16} className="text-cherry" /> Featured Event
              </span>
            </label>

            <label className="inline-flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                name="registrationClosed"
                checked={form.registrationClosed}
                onChange={handleChange}
                className="w-5 h-5 accent-cherry rounded"
              />
              <span className="text-sm font-bold text-brown-800 flex items-center gap-1.5">
                <Lock size={16} className="text-cherry" /> Close Participant Entry
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 bg-cherry text-vanilla rounded-full font-bold uppercase tracking-widest text-xs hover:bg-brown-600 transition-colors shadow-md disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
          </button>
        </div>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-cream-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-brown-800">All Events</h2>
          <span className="bg-cream-100 text-brown-800 px-3 py-1 rounded-full text-xs font-bold font-mono uppercase">
            Total: {events.length}
          </span>
        </div>

        {loading ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="text-center py-8 text-brown-800/60 font-mono text-sm uppercase">No events yet. Create one above.</p>
        ) : (
          <div className="space-y-4">
            {events.map((ev) => (
              <div key={ev.id} className="p-5 rounded-2xl border border-cream-200 bg-cream-50/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  {ev.posterUrl && (
                    <img
                      src={ev.posterUrl}
                      alt={ev.title}
                      className="w-full md:w-32 h-24 object-cover rounded-xl border border-cream-200 shrink-0"
                    />
                  )}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-bold text-brown-800">{ev.title}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brown-800 text-vanilla">
                        {ev.category}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        ev.status === 'approved' ? 'bg-green-100 text-green-700' :
                        ev.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {ev.status}
                      </span>
                      {ev.featured && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cherry text-vanilla">
                          Featured
                        </span>
                      )}
                      {ev.registrationClosed && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gray-200 text-gray-800">
                          Entries Closed
                        </span>
                      )}
                      {isEventEnded(ev) && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brown-800/15 text-brown-800">
                          Ended
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-brown-600 line-clamp-2">{ev.description}</p>
                    <div className="flex flex-wrap gap-4 text-xs font-mono text-brown-800/70">
                      <span className="flex items-center gap-1"><Calendar size={14} /> {ev.date}</span>
                      <span className="flex items-center gap-1"><Clock size={14} /> {formatEventTimeRange(ev.startTime, ev.endTime)}</span>
                      <span className="flex items-center gap-1"><MapPin size={14} /> {ev.venue}</span>
                      <span className="flex items-center gap-1"><Users size={14} /> {ev.registrationCount} / {ev.capacity || '∞'}</span>
                      {safeExternalUrl(ev.registrationUrl) && (
                        <a
                          href={safeExternalUrl(ev.registrationUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-cherry hover:underline"
                        >
                          <ExternalLink size={14} /> Form URL
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleRegistration(ev)}
                    className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 ${
                      ev.registrationClosed
                        ? 'bg-green-50 text-green-700 hover:bg-green-100'
                        : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    {ev.registrationClosed ? <><Unlock size={14} /> Reopen Entry</> : <><Lock size={14} /> Close Entry</>}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(ev)}
                    className="px-4 py-2 rounded-xl border border-cream-200 bg-white text-brown-800 font-bold text-xs uppercase tracking-wider hover:bg-cream-100 flex items-center gap-1.5"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ev.id)}
                    className="px-4 py-2 rounded-xl bg-red-50 text-red-700 font-bold text-xs uppercase tracking-wider hover:bg-red-100 flex items-center gap-1.5"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventManagement;
