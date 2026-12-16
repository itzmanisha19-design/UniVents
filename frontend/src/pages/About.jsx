import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle, MessageSquare, Shield } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10 animate-in fade-in duration-500">
      <div className="text-center space-y-3">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-cherry">
          Campus Event Management Portal
        </span>
        <h1 className="text-4xl md:text-5xl font-quiche text-brown-800">About UniVents</h1>
        <p className="text-sm md:text-base text-brown-600 max-w-2xl mx-auto leading-relaxed">
          UniVents connects campus clubs, faculty coordinators, and students in one unified hub—discover live and upcoming events, submit club proposals for approval, manage registrations, and collect post-event feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-cream-200 shadow-sm space-y-2">
          <Calendar className="text-cherry" size={24} />
          <h2 className="text-lg font-bold text-brown-800">Live &amp; Upcoming Schedule</h2>
          <p className="text-sm text-brown-600">
            Browse ongoing campus events in real time or plan ahead with verified dates, start/end times, venues, and capacity tracking.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-cream-200 shadow-sm space-y-2">
          <CheckCircle className="text-cherry" size={24} />
          <h2 className="text-lg font-bold text-brown-800">Club Proposals &amp; Participant Lists</h2>
          <p className="text-sm text-brown-600">
            Students can pitch club events with posters and form links; once approved by admins, creators can monitor registered attendees and close entries anytime.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-cream-200 shadow-sm space-y-2">
          <MessageSquare className="text-cherry" size={24} />
          <h2 className="text-lg font-bold text-brown-800">Post-Event Feedback Loop</h2>
          <p className="text-sm text-brown-600">
            Event feedback opens automatically after an event ends so attendees can rate sessions and both organizers and admins can review insights.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-cream-200 shadow-sm space-y-2">
          <Shield className="text-cherry" size={24} />
          <h2 className="text-lg font-bold text-brown-800">Role-Separated Portals</h2>
          <p className="text-sm text-brown-600">
            Dedicated Student and Admin workspaces secured with JWT authentication, portal-specific sign-in enforcement, and PostgreSQL persistence.
          </p>
        </div>
      </div>

      <div className="bg-brown-800 text-vanilla rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold">Ready to join campus events?</h3>
          <p className="text-xs text-cream-200/80 mt-1">Sign in with your student credentials or create a new student account.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/login" className="px-5 py-2.5 rounded-full bg-vanilla text-brown-800 font-bold text-xs uppercase tracking-wider hover:bg-cream-200">
            Student Login
          </Link>
          <Link to="/register" className="px-5 py-2.5 rounded-full border border-white/25 text-vanilla font-bold text-xs uppercase tracking-wider hover:bg-white/10">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;

