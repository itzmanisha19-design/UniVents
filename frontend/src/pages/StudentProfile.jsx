import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { studentApi } from '../services/api';
import { EVENT_TYPE_OPTIONS, INTEREST_OPTIONS, SKILL_OPTIONS } from '../constants/options';

const StudentProfile = () => {
  const { currentUser, userData, reloadUserData } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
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
    if (!userData) return;
    setFormData({
      fullName: userData.fullName || '',
      dob: userData.dob || '',
      gender: userData.gender || '',
      phone: userData.phone || '',
      studentId: userData.studentId || '',
      department: userData.department || '',
      yearOfStudy: userData.yearOfStudy || '',
      section: userData.section || '',
      batch: userData.batch || '',
      interests: userData.interests || [],
      skills: userData.skills || [],
      preferredEventTypes: userData.preferredEventTypes || [],
      bio: userData.bio || '',
      clubName: userData.clubName || '',
      clubRole: userData.clubRole || '',
      clubId: userData.clubId || '',
      facultyCoordinator: userData.facultyCoordinator || '',
    });
  }, [userData]);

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
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await studentApi.updateProfile(formData);
      await reloadUserData();
      setSuccess('Profile saved to database.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-quiche text-brown-800">My Profile</h1>
        <p className="text-brown-600 mt-1">View and update your personal, academic, interest, skill, and club fields.</p>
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

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-cream-200 space-y-10">
        <section>
          <h2 className="text-lg font-bold font-mono uppercase tracking-widest text-cherry mb-4 border-b border-cream-200 pb-2">
            Personal Info
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Full Name *</label>
              <input required name="fullName" value={formData.fullName} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Email</label>
              <input disabled value={currentUser?.email || ''} className="w-full bg-cream-200/50 border-2 border-cream-200 text-brown-800/60 p-3 rounded-xl cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Phone (10 digits) *</label>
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
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Date of Birth</label>
              <input name="dob" value={formData.dob} onChange={handleChange} type="date" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold font-mono uppercase tracking-widest text-cherry mb-4 border-b border-cream-200 pb-2">
            College Info
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Student ID *</label>
              <input required name="studentId" value={formData.studentId} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Department *</label>
              <input required name="department" value={formData.department} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Year of Study *</label>
              <select required name="yearOfStudy" value={formData.yearOfStudy} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none">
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
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Section</label>
              <input name="section" value={formData.section} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Batch</label>
              <input name="batch" value={formData.batch} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-lg font-bold font-mono uppercase tracking-widest text-cherry mb-4 border-b border-cream-200 pb-2">
            Interests, Skills & Bio
          </h2>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Interests</label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleToggle('interests', item)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border-2 ${
                    formData.interests.includes(item)
                      ? 'bg-cherry border-cherry text-vanilla'
                      : 'bg-transparent border-cream-200 text-brown-800'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Skills</label>
            <div className="flex flex-wrap gap-2">
              {SKILL_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleToggle('skills', item)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border-2 ${
                    formData.skills.includes(item)
                      ? 'bg-brown-600 border-brown-600 text-vanilla'
                      : 'bg-transparent border-cream-200 text-brown-800'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Preferred Event Types</label>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPE_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleToggle('preferredEventTypes', item)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border-2 ${
                    formData.preferredEventTypes.includes(item)
                      ? 'bg-brown-800 border-brown-800 text-vanilla'
                      : 'bg-transparent border-cream-200 text-brown-800'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Bio</label>
            <textarea name="bio" rows="3" value={formData.bio} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none resize-none" />
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold font-mono uppercase tracking-widest text-cherry mb-4 border-b border-cream-200 pb-2">
            Club / Organization
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Club Name</label>
              <input name="clubName" value={formData.clubName} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Club Role</label>
              <input name="clubRole" value={formData.clubRole} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Club ID</label>
              <input name="clubId" value={formData.clubId} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Faculty Coordinator</label>
              <input name="facultyCoordinator" value={formData.facultyCoordinator} onChange={handleChange} className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="px-8 py-4 bg-cherry text-vanilla rounded-full font-bold uppercase tracking-widest text-xs hover:bg-brown-600 transition-colors shadow-md flex items-center gap-2 disabled:opacity-50"
        >
          <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default StudentProfile;
