import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const [isLogin, setIsLogin] = useState(location.pathname !== '/register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const isReg = location.pathname === '/register';
    setIsLogin(!isReg);
    setError('');
    if (isReg) {
      setSuccess('');
    }
  }, [location.pathname]);

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const cleanEmail = email.trim();
      if (isLogin) {
        await login(cleanEmail, password, 'student');
        const target = from && from.startsWith('/student') ? from : '/student/dashboard';
        navigate(target, { replace: true });
      } else {
        await signup(cleanEmail, password, name.trim());
        setEmail(cleanEmail);
        setPassword('');
        setName('');
        setIsLogin(true);
        setSuccess('Account created! Please sign in with your new email and password.');
        if (location.pathname !== '/login') {
          navigate('/login', { replace: true });
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || (isLogin ? 'Failed to log in.' : 'Failed to create account.'));
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-cream-200 p-7 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-quiche text-xl text-brown-800 tracking-tight">
            <img
              src="/univents-logo.png"
              alt="UniVents Logo"
              className="h-10 w-auto rounded-lg border border-cream-200"
            />
            <span>UniVents</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold font-mono uppercase tracking-wider text-brown-800/70 hover:text-brown-800"
          >
            <ArrowLeft size={14} /> Home
          </Link>
        </div>

        <div className="grid grid-cols-2 bg-cream-100 p-1 rounded-full border border-cream-200">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError('');
              setSuccess('');
            }}
            className={`py-2 rounded-full text-xs font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer ${
              isLogin ? 'bg-brown-800 text-vanilla shadow-sm' : 'text-brown-800/70 hover:text-brown-800'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError('');
              setSuccess('');
            }}
            className={`py-2 rounded-full text-xs font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer ${
              !isLogin ? 'bg-brown-800 text-vanilla shadow-sm' : 'text-brown-800/70 hover:text-brown-800'
            }`}
          >
            Sign Up
          </button>
        </div>

        <div>
          <h1 className="text-2xl font-quiche text-brown-800">
            {isLogin ? 'Student Sign In' : 'Create Student Account'}
          </h1>
        </div>

        {success && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs font-bold text-center">
            {success}
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brown-800/40" />
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 placeholder-brown-800/40 pl-10 pr-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:border-brown-400"
              />
            </div>
          )}

          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brown-800/40" />
            <input
              type="email"
              required
              placeholder="student@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 placeholder-brown-800/40 pl-10 pr-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:border-brown-400"
            />
          </div>

          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brown-800/40" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={isLogin ? undefined : 6}
              placeholder={isLogin ? 'Password' : 'Password (min 6 characters)'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-cream-100 border-2 border-cream-200 text-brown-800 placeholder-brown-800/40 pl-10 pr-10 py-3 rounded-xl text-sm font-medium focus:outline-none focus:border-brown-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brown-800/50 hover:text-brown-800 cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-cherry hover:bg-brown-600 text-vanilla text-xs font-bold uppercase tracking-widest shadow-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="pt-4 border-t border-cream-200 text-center">
          <Link
            to="/admin/login"
            className="text-xs font-bold font-mono uppercase tracking-widest text-cherry hover:text-brown-600"
          >
            Admin Login &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Auth;
