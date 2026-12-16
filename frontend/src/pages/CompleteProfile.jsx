import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { studentApi } from '../services/api';
import { EVENT_TYPE_OPTIONS, INTEREST_OPTIONS, SKILL_OPTIONS } from '../constants/options';

const CompleteProfile = () => {
  const { currentUser, userData, reloadUserData } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    // Personal Info
    fullName: '',
    dob: '',
    gender: '',
    phone: '',
    // College Info
    studentId: '',
    department: '',
    yearOfStudy: '',
    section: '',
    batch: '',
    // Interests & Skills
    interests: [],
    skills: [],
    preferredEventTypes: [],
    bio: '',
    // Club Info
    clubName: '',
    clubRole: '',
    clubId: '',
    facultyCoordinator: ''
  });

  const interestOptions = INTEREST_OPTIONS;
  const skillOptions = SKILL_OPTIONS;
  const eventTypeOptions = EVENT_TYPE_OPTIONS;

  useEffect(() => {
    // If the profile is already completed, boot them to the dashboard
    if (userData?.profileCompleted) {
      navigate('/student/dashboard', { replace: true });
    }
  }, [userData, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData(prev => ({ ...prev, phone: digitsOnly }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (field, item) => {
    setFormData(prev => {
      const isSelected = prev[field].includes(item);
      return {
        ...prev,
        [field]: isSelected 
          ? prev[field].filter(i => i !== item)
          : [...prev[field], item]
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
      
      // Reload the global auth state so it knows the profile is done
      await reloadUserData();
      
      // Redirect to dashboard
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to save profile. Please try again.");
    }
    
    setLoading(false);
  };

  return (
    <div className="py-12 px-4 max-w-4xl mx-auto w-full">
      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-cream-200">
        
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-quiche text-brown-800 mb-2">complete your profile.</h1>
          <p className="font-mono text-xs tracking-widest uppercase text-brown-800/60">
            Tell us about yourself to unlock the student dashboard
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-12">
          
          {/* Section 1: Personal Info */}
          <section>
            <h2 className="text-xl font-bold font-mono uppercase tracking-widest text-cherry mb-6 border-b-2 border-cream-200 pb-2">
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Full Name *</label>
                <input required name="fullName" value={formData.fullName} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Email Address</label>
                <input disabled type="email" value={currentUser?.email || ''} className="w-full bg-cream-200/50 border-2 border-cream-200 text-brown-800/60 p-3 rounded-xl cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Phone Number (10 digits) *</label>
                <input required name="phone" value={formData.phone} onChange={handleChange} type="tel" inputMode="numeric" pattern="[0-9]{10}" minLength={10} maxLength={10} placeholder="10-digit mobile number" title="Enter a valid 10-digit phone number" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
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

          {/* Section 2: College Info */}
          <section>
            <h2 className="text-xl font-bold font-mono uppercase tracking-widest text-cherry mb-6 border-b-2 border-cream-200 pb-2">
              College Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Student ID / Register No *</label>
                <input required name="studentId" value={formData.studentId} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Department *</label>
                <input required name="department" value={formData.department} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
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
                <input name="section" value={formData.section} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Class / Batch</label>
                <input name="batch" value={formData.batch} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
            </div>
          </section>

          {/* Section 3: Interests & Skills */}
          <section>
            <h2 className="text-xl font-bold font-mono uppercase tracking-widest text-cherry mb-6 border-b-2 border-cream-200 pb-2">
              Interests & Skills
            </h2>
            <div className="space-y-8">
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-3">Select your interests</label>
                <div className="flex flex-wrap gap-2">
                  {interestOptions.map(interest => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => handleToggle('interests', interest)}
                      className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border-2 ${
                        formData.interests.includes(interest)
                          ? 'bg-cherry border-cherry text-vanilla'
                          : 'bg-transparent border-cream-200 text-brown-800 hover:border-brown-400'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-3">Select your skills</label>
                <div className="flex flex-wrap gap-2">
                  {skillOptions.map(skill => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => handleToggle('skills', skill)}
                      className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border-2 ${
                        formData.skills.includes(skill)
                          ? 'bg-brown-600 border-brown-600 text-vanilla'
                          : 'bg-transparent border-cream-200 text-brown-800 hover:border-brown-400'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-3">Preferred Event Types</label>
                <div className="flex flex-wrap gap-2">
                  {eventTypeOptions.map(eventType => (
                    <button
                      key={eventType}
                      type="button"
                      onClick={() => handleToggle('preferredEventTypes', eventType)}
                      className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border-2 ${
                        formData.preferredEventTypes.includes(eventType)
                          ? 'bg-brown-800 border-brown-800 text-vanilla'
                          : 'bg-transparent border-cream-200 text-brown-800 hover:border-brown-400'
                      }`}
                    >
                      {eventType}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Short Bio</label>
                <textarea name="bio" value={formData.bio} onChange={handleChange} rows="3" placeholder="Tell us a little bit about yourself..." className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none resize-none"></textarea>
              </div>
            </div>
          </section>

          {/* Section 4: Club Info */}
          <section>
            <h2 className="text-xl font-bold font-mono uppercase tracking-widest text-cherry mb-6 border-b-2 border-cream-200 pb-2">
              Club / Organization (Optional)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Club / Org Name</label>
                <input name="clubName" value={formData.clubName} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Club Role</label>
                <input name="clubRole" value={formData.clubRole} onChange={handleChange} type="text" placeholder="e.g. Member, President" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Club ID</label>
                <input name="clubId" value={formData.clubId} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold font-mono uppercase tracking-widest text-brown-800 mb-2">Faculty Coordinator</label>
                <input name="facultyCoordinator" value={formData.facultyCoordinator} onChange={handleChange} type="text" className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 p-3 rounded-xl focus:border-brown-400 focus:outline-none" />
              </div>
            </div>
          </section>

          <div className="pt-8 border-t-2 border-cream-200">
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto md:px-16 flex justify-center py-5 mx-auto rounded-full shadow-xl text-base font-bold uppercase tracking-widest text-vanilla bg-cherry hover:bg-brown-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cherry transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {loading ? 'Saving...' : 'Save & Continue'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;
