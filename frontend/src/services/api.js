const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const TOKEN_KEY = 'univents_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fieldDetails = data?.fields ? Object.entries(data.fields).map(([k, v]) => `${k}: ${v}`).join('; ') : '';
    const message =
      (data?.message && data.message !== 'Invalid request parameters' ? data.message : '') ||
      fieldDetails ||
      data?.message ||
      `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.fields = data?.fields;
    throw err;
  }

  return data;
}

export const authApi = {
  signup: (email, password, fullName) =>
    apiFetch('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    }),
  login: (email, password, portal) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(portal ? { email, password, portal } : { email, password }),
    }),
  me: () => apiFetch('/auth/me'),
};

export const eventsApi = {
  listApproved: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();
    return apiFetch(`/events${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => apiFetch(`/events/${id}`),
};

export const studentApi = {
  updateProfile: (profileData) =>
    apiFetch('/users/me/profile', {
      method: 'PUT',
      body: JSON.stringify({
        ...profileData,
        dob: profileData.dob || null,
      }),
    }),
  registerEvent: (eventId, formConfirmed = false) =>
    apiFetch(`/events/${eventId}/register`, {
      method: 'POST',
      body: JSON.stringify({ formConfirmed }),
    }),
  unregisterEvent: (eventId) => apiFetch(`/events/${eventId}/register`, { method: 'DELETE' }),
  getRegistrations: () => apiFetch('/student/registrations'),
  saveEvent: (eventId) => apiFetch(`/events/${eventId}/save`, { method: 'POST' }),
  unsaveEvent: (eventId) => apiFetch(`/events/${eventId}/save`, { method: 'DELETE' }),
  getSavedEvents: () => apiFetch('/student/saved-events'),
  getSubmissions: () => apiFetch('/student/submissions'),
  createSubmission: (payload) =>
    apiFetch('/student/submissions', { method: 'POST', body: JSON.stringify(payload) }),
  setSubmissionRegistrationStatus: (id, registrationClosed) =>
    apiFetch(`/student/submissions/${id}/registration-status`, {
      method: 'PATCH',
      body: JSON.stringify({ registrationClosed }),
    }),
  getSubmissionParticipants: (id) => apiFetch(`/student/submissions/${id}/participants`),
  getSubmissionFeedback: (id) => apiFetch(`/student/submissions/${id}/feedback`),
  getFeedbackEligibleEvents: () => apiFetch('/student/feedback/eligible-events'),
  getFeedback: () => apiFetch('/student/feedback'),
  submitFeedback: (payload) =>
    apiFetch('/student/feedback', { method: 'POST', body: JSON.stringify(payload) }),
};

export const adminApi = {
  getDashboardStats: () => apiFetch('/admin/dashboard'),
  getStudents: () => apiFetch('/admin/students'),
  setStudentBan: (id, banned) =>
    apiFetch(`/admin/students/${id}/ban`, { method: 'PATCH', body: JSON.stringify({ banned }) }),
  getEvents: () => apiFetch('/admin/events'),
  createEvent: (payload) =>
    apiFetch('/admin/events', { method: 'POST', body: JSON.stringify(payload) }),
  updateEvent: (id, payload) =>
    apiFetch(`/admin/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEvent: (id) => apiFetch(`/admin/events/${id}`, { method: 'DELETE' }),
  setRegistrationStatus: (id, registrationClosed) =>
    apiFetch(`/admin/events/${id}/registration-status`, {
      method: 'PATCH',
      body: JSON.stringify({ registrationClosed }),
    }),
  getSubmissions: () => apiFetch('/admin/submissions'),
  reviewSubmission: (id, status, adminRemarks) =>
    apiFetch(`/admin/submissions/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminRemarks }),
    }),
  getFeedback: () => apiFetch('/admin/feedback'),
  respondFeedback: (id, adminResponse) =>
    apiFetch(`/admin/feedback/${id}/respond`, {
      method: 'PATCH',
      body: JSON.stringify({ adminResponse }),
    }),
};

export const filesApi = {
  uploadPoster: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch('/files/upload', {
      method: 'POST',
      body: formData,
    });
  },
};

