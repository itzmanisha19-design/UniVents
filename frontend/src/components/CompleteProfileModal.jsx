import React, { useEffect, useState } from 'react';
import { LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { studentApi } from '../services/api';
import { EVENT_TYPE_OPTIONS, INTEREST_OPTIONS, SKILL_OPTIONS } from '../constants/options';

const CompleteProfileModal = () => {
  const { currentUser, userData, reloadUserData, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    fullName: userData?.fullName || '',
    dob: '',
    gender: '',
    phone: '',
    studentId: '',
    department: '',
    yearOfStudy: '',
    section: '',
    batch: '',
    interests: [],
    skills: [],
    preferredEventTypes: [],
    bio: '',
    clubName: '',
    clubRole: '',
    clubId: '',
    facultyCoordinator: '',
  });

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    if (userData?.fullName) {
      setFormData((prev) => (prev.fullName ? prev : { ...prev, fullName: userData.fullName }));
    }
  }, [userData?.fullName]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, phone: digitsOnly }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggle = (field, item) => {
    setFormData((prev) => {
      const exists = prev[field].includes(item);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((i) => i !== item) : [...prev[field], item],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    setError('');
    try {
      await studentApi.updateProfile(formData);
      await reloadUserData();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-start justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-profile-title"
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full my-6 shadow-2xl border border-cream-200 overflow-hidden">
        <div className="bg-brown-800 text-vanilla px-6 py-5 sm:px-8 flex items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold font-mono uppercase tracking-widest text-cream-200/80">
              <ShieldAlert size={13} /> Action Required to Continue
            </span>
            <h2 id="complete-profile-title" className="text-2xl sm:text-3xl font-quiche mt-1">
              Complete Your Profile
            </h2>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold font-mono uppercase tracking-wider text-vanilla cursor-pointer shrink-0"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8">
          <p className="text-sm text-brown-600 bg-cream-100 border border-cream-200 rounded-2xl p-4">
            Welcome to UniVents! Fill in your details below to unlock your Student Dashboard, event registrations, and club submissions.
          </p>

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-bold text-center">
              {error}
            </div>
          )}

          {/* Personal Info (users table) */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-cherry border-b border-cream-200 pb-2">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Full Name *</label>
                <input required name="fullName" value={formData.fullName} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Email Address</label>
                <input disabled value={currentUser?.email || ''} type="email" className="w-full bg-cream-200/50 border-2 border-cream-200 text-brown-800/60 p-2.5 rounded-xl text-sm cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Phone Number (10 digits) *</label>
                <input
                  required
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  minLength={10}
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  title="Enter a valid 10-digit phone number"
                  className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Date of Birth</label>
                <input name="dob" value={formData.dob} onChange={handleChange} type="date" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none">
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non-binary">Non-binary</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>
            </div>
          </section>

          {/* College Info (users table) */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-cherry border-b border-cream-200 pb-2">
              College Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Student ID / Register No *</label>
                <input required name="studentId" value={formData.studentId} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Department *</label>
                <input required name="department" value={formData.department} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Year of Study *</label>
                <select required name="yearOfStudy" value={formData.yearOfStudy} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none">
                  <option value="">Select Year</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                  <option value="5">5th+ Year</option>
                  <option value="alumni">Alumni</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Section</label>
                <input name="section" value={formData.section} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Class / Batch</label>
                <input name="batch" value={formData.batch} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
            </div>
          </section>

          {/* Interests, Skills & Bio */}
          <section className="space-y-5">
            <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-cherry border-b border-cream-200 pb-2">
              Interests, Skills &amp; Bio
            </h3>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-2">Interests</label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleToggle('interests', item)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border-2 cursor-pointer ${
                      formData.interests.includes(item)
                        ? 'bg-cherry border-cherry text-vanilla'
                        : 'bg-transparent border-cream-200 text-brown-800 hover:border-brown-400'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-2">Skills</label>
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleToggle('skills', item)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border-2 cursor-pointer ${
                      formData.skills.includes(item)
                        ? 'bg-brown-600 border-brown-600 text-vanilla'
                        : 'bg-transparent border-cream-200 text-brown-800 hover:border-brown-400'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-2">Preferred Event Types</label>
              <div className="flex flex-wrap gap-2">
                {EVENT_TYPE_OPTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleToggle('preferredEventTypes', item)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border-2 cursor-pointer ${
                      formData.preferredEventTypes.includes(item)
                        ? 'bg-brown-800 border-brown-800 text-vanilla'
                        : 'bg-transparent border-cream-200 text-brown-800 hover:border-brown-400'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Short Bio</label>
              <textarea name="bio" value={formData.bio} onChange={handleChange} rows="2" placeholder="Tell us a bit about yourself..." className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none resize-none" />
            </div>
          </section>

          {/* Club / Organization */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-cherry border-b border-cream-200 pb-2">
              Club / Organization (Optional)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Club / Org Name</label>
                <input name="clubName" value={formData.clubName} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Club Role</label>
                <input name="clubRole" value={formData.clubRole} onChange={handleChange} type="text" placeholder="e.g. Member, President" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Club ID</label>
                <input name="clubId" value={formData.clubId} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-wider text-brown-800 mb-1.5">Faculty Coordinator</label>
                <input name="facultyCoordinator" value={formData.facultyCoordinator} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-2.5 rounded-xl text-sm focus:border-brown-400 focus:outline-none" />
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-full bg-cherry hover:bg-brown-600 text-vanilla text-xs font-bold uppercase tracking-widest shadow-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Saving Profile...' : 'Save Profile & Unlock Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfileModal;
