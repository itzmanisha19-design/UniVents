import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminAuth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email.trim(), password, 'admin');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
      setError(err.message || 'Invalid Admin ID or password.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-brown-800 text-vanilla rounded-3xl shadow-xl p-7 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-quiche text-xl text-vanilla tracking-tight">
            <img
              src="/univents-logo.png"
              alt="UniVents Logo"
              className="h-10 w-auto rounded-lg shadow-sm"
            />
            <span>UniVents</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold font-mono uppercase tracking-wider text-cream-200/80 hover:text-vanilla"
          >
            <ArrowLeft size={14} /> Home
          </Link>
        </div>

        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold font-mono uppercase tracking-widest text-cream-200/75">
            <ShieldCheck size={13} /> Admin Portal
          </span>
          <h1 className="text-2xl font-quiche text-vanilla">Admin Sign In</h1>
        </div>

        {error && (
          <div className="p-3 bg-black/30 border border-red-400/50 text-red-200 rounded-xl text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-vanilla/50" />
            <input
              type="email"
              required
              placeholder="Admin Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/25 border-2 border-white/15 text-vanilla placeholder-vanilla/40 pl-10 pr-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:border-vanilla/60"
            />
          </div>

          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-vanilla/50" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/25 border-2 border-white/15 text-vanilla placeholder-vanilla/40 pl-10 pr-10 py-3 rounded-xl text-sm font-medium focus:outline-none focus:border-vanilla/60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-vanilla/60 hover:text-vanilla cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-vanilla hover:bg-cream-200 text-brown-800 text-xs font-bold uppercase tracking-widest shadow-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </form>

        <div className="pt-4 border-t border-white/15 text-center">
          <Link
            to="/login"
            className="text-xs font-bold font-mono uppercase tracking-widest text-cream-200/80 hover:text-vanilla"
          >
            Student Login &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminAuth;
