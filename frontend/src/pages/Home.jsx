import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi } from '../services/api';
import { formatEventTimeRange, isEventLiveNow } from '../utils/format';
import {
  Monitor,
  Music,
  Trophy,
  Wrench,
  Terminal,
  Mic,
  Award,
  Compass,
  Ticket,
  CheckCircle,
  Shield,
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';

const HeroSection = ({ events, onSelectEvent }) => (
  <section className="relative pt-24 pb-20 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[60vh] overflow-hidden">
    <div className="z-20 mb-10 text-center px-4">
      <div className="mb-6">
        <span className="text-lg md:text-xl font-mono font-medium text-brown-800/80 block mb-2 lowercase tracking-widest">
          welcome to
        </span>
        <h1 className="text-5xl md:text-7xl font-quiche font-normal text-brown-800 leading-tight tracking-tight">
          UniVents<span className="text-brown-600">.</span>
        </h1>
      </div>
      <p className="text-sm md:text-base font-mono font-medium text-brown-800/70 mb-10 max-w-2xl mx-auto leading-relaxed tracking-[0.2em] uppercase">
        Discover Workshops, Cultural Fests & Hackathons
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/register" className="px-8 py-4 bg-brown-800 text-vanilla font-bold uppercase tracking-widest rounded-full hover:bg-brown-600 transition-colors shadow-xl hover:-translate-y-1 text-center">
          Sign Up Now
        </Link>
        <Link to="/login" className="px-8 py-4 bg-vanilla text-brown-800 border-2 border-brown-800 font-bold uppercase tracking-widest rounded-full hover:bg-cream-200 transition-colors shadow-md hover:-translate-y-1 text-center">
          Log In
        </Link>
      </div>
    </div>

    {events.length > 0 && (
      <div className="w-full relative mt-4 overflow-hidden flex justify-center py-6">
        <div className={events.length > 3 ? 'flex animate-marquee whitespace-nowrap gap-8 items-stretch w-max px-8' : 'flex flex-wrap justify-center gap-6 px-4'}>
          {events.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => onSelectEvent(ev)}
              className="flex-shrink-0 bg-white p-3 rounded-2xl shadow-md border border-cream-200 w-60 flex flex-col text-left hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer"
            >
              <div className="h-36 w-full rounded-xl overflow-hidden mb-3 bg-cherry flex items-center justify-center">
                {ev.posterUrl ? (
                  <img src={ev.posterUrl} alt={ev.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="p-2 text-center text-white font-black leading-tight text-sm whitespace-normal">
                    {ev.title}
                  </span>
                )}
              </div>
              <p className="text-brown-800 font-bold text-sm truncate w-full">{ev.title}</p>
              <p className="text-brown-600 font-mono text-[11px] uppercase tracking-wider mt-1">
                {ev.date || 'TBA'} • {formatEventTimeRange(ev.startTime, ev.endTime)}
              </p>
            </button>
          ))}
        </div>
      </div>
    )}
  </section>
);

const FeaturedEvent = ({ events, onSelectEvent }) => {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [activeIndex, setActiveIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const liveEvents = (events || []).filter((ev) => isEventLiveNow(ev));
  const upcomingEvents = (events || []).filter((ev) => !isEventLiveNow(ev));
  const visibleEvents = activeTab === 'live' ? liveEvents : upcomingEvents;

  useEffect(() => {
    if (visibleEvents.length <= 1 || showAll) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % visibleEvents.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [visibleEvents.length, showAll, activeTab]);

  if (!events || events.length === 0) return null;

  const safeIndex = visibleEvents.length > 0 ? activeIndex % visibleEvents.length : 0;
  const event = visibleEvents[safeIndex];
  const todayStr = new Date().toLocaleDateString('en-CA');
  const isToday = event?.date === todayStr;

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setActiveIndex(0);
    setShowAll(false);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + visibleEvents.length) % visibleEvents.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % visibleEvents.length);
  };

  return (
    <section className="py-16 px-4 bg-brown-800 text-vanilla">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="hidden sm:block sm:w-40 font-mono text-xs text-cream-200/80">
            {!showAll && visibleEvents.length > 1 ? `${safeIndex + 1} / ${visibleEvents.length}` : ''}
          </div>

          <div className="inline-flex items-center bg-black/25 p-1.5 rounded-full border border-white/15 mx-auto">
            <button
              type="button"
              onClick={() => handleTabChange('upcoming')}
              className={`px-5 py-2 rounded-full text-xs font-bold font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === 'upcoming'
                  ? 'bg-vanilla text-brown-800 shadow'
                  : 'text-cream-200/80 hover:text-vanilla'
              }`}
            >
              Upcoming Events ({upcomingEvents.length})
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('live')}
              className={`px-5 py-2 rounded-full text-xs font-bold font-mono uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'live'
                  ? 'bg-vanilla text-brown-800 shadow'
                  : 'text-cream-200/80 hover:text-vanilla'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${liveEvents.length > 0 ? 'bg-green-500 animate-pulse' : 'bg-white/40'}`} />
              Live Events ({liveEvents.length})
            </button>
          </div>

          <div className="sm:w-40 text-right">
            {visibleEvents.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-xs font-bold font-mono uppercase tracking-widest text-cream-200/90 hover:text-vanilla underline underline-offset-4 cursor-pointer transition-colors"
              >
                {showAll ? 'Back to Rotation' : `Show All Events (${visibleEvents.length})`}
              </button>
            )}
          </div>
        </div>

        {visibleEvents.length === 0 ? (
          <div className="bg-black/15 rounded-3xl border border-white/15 p-12 text-center">
            <p className="text-lg font-bold text-vanilla">
              {activeTab === 'live' ? 'No live events happening right now.' : 'No upcoming events scheduled yet.'}
            </p>
            <p className="text-xs font-mono uppercase tracking-widest text-cream-200/70 mt-2">
              {activeTab === 'live'
                ? 'Switch to Upcoming Events to view scheduled campus events.'
                : 'Check Live Events to see if anything is happening right now.'}
            </p>
          </div>
        ) : showAll ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelectEvent(ev)}
                className="bg-black/20 rounded-2xl overflow-hidden border border-white/15 hover:border-vanilla/50 hover:-translate-y-1 transition-all flex flex-col text-left cursor-pointer group shadow-lg"
              >
                <div className="h-48 w-full bg-black/30 relative overflow-hidden">
                  {ev.posterUrl ? (
                    <img
                      src={ev.posterUrl}
                      alt={ev.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-black text-2xl text-vanilla/20">
                      UNIVENTS
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-brown-600 text-vanilla text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    {ev.category}
                  </span>
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    {isEventLiveNow(ev) ? (
                      <span className="bg-green-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        Live Now
                      </span>
                    ) : ev.date === todayStr ? (
                      <span className="bg-vanilla text-brown-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        Today
                      </span>
                    ) : null}
                    {ev.registrationClosed && (
                      <span className="bg-gray-900/90 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        Closed
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5 w-full space-y-1.5">
                  <h3 className="text-lg font-bold text-vanilla line-clamp-1">{ev.title}</h3>
                  <p className="text-xs font-mono text-cream-200/80 flex items-center gap-1.5">
                    <Calendar size={13} /> {ev.date || 'TBA'} • {formatEventTimeRange(ev.startTime, ev.endTime)}
                  </p>
                  <p className="text-xs font-mono text-cream-200/70 flex items-center gap-1.5 line-clamp-1">
                    <MapPin size={13} /> {ev.venue || 'TBA'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 bg-black/15 rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
              <div className="h-72 lg:h-[400px] bg-black/30 relative overflow-hidden">
                {event.posterUrl ? (
                  <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover object-center" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-black text-4xl text-vanilla/20">
                    UNIVENTS
                  </div>
                )}
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className="bg-brown-600 text-vanilla text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
                    {event.category}
                  </span>
                  {isEventLiveNow(event) ? (
                    <span className="bg-green-600 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" /> Live Now
                    </span>
                  ) : isToday ? (
                    <span className="bg-vanilla text-brown-800 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
                      Today
                    </span>
                  ) : null}
                  {event.registrationClosed && (
                    <span className="bg-gray-900/90 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow flex items-center gap-1">
                      <Lock size={12} /> Entries Closed
                    </span>
                  )}
                </div>
              </div>
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <h3 className="text-3xl md:text-5xl font-black text-vanilla mb-4 leading-tight">{event.title}</h3>
                <p className="text-cream-100/85 text-base md:text-lg mb-8 line-clamp-3">{event.description}</p>
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div>
                    <p className="text-cream-200/70 text-xs font-bold uppercase tracking-widest mb-1">Date</p>
                    <p className="font-semibold text-vanilla">{event.date || 'TBA'}</p>
                  </div>
                  <div>
                    <p className="text-cream-200/70 text-xs font-bold uppercase tracking-widest mb-1">Time</p>
                    <p className="font-semibold text-vanilla">{formatEventTimeRange(event.startTime, event.endTime)}</p>
                  </div>
                  <div>
                    <p className="text-cream-200/70 text-xs font-bold uppercase tracking-widest mb-1">Location</p>
                    <p className="font-semibold text-vanilla">{event.venue || 'TBA'}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectEvent(event)}
                  className="inline-flex items-center justify-center px-8 py-4 bg-vanilla text-brown-800 font-bold uppercase tracking-widest text-xs rounded-full hover:bg-cream-200 transition-colors w-full sm:w-auto shadow-lg hover:-translate-y-0.5 cursor-pointer"
                >
                  {event.registrationClosed ? 'View Details (Entries Closed)' : 'View Details & Apply Form'}
                </button>
              </div>
            </div>

            {visibleEvents.length > 1 && (
              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous event"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-vanilla transition-colors cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex items-center gap-2">
                  {visibleEvents.map((ev, idx) => (
                    <button
                      key={ev.id}
                      type="button"
                      aria-label={`Show ${ev.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        idx === safeIndex ? 'w-8 bg-vanilla' : 'w-2.5 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next event"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-vanilla transition-colors cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

const EventDetailModal = ({ event, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!event) return null;

  const handleCopy = async () => {
    if (!event.registrationUrl) return;
    try {
      await navigator.clipboard.writeText(event.registrationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-cream-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-64 bg-cream-200">
          {event.posterUrl ? (
            <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-black text-3xl text-brown-800/20">
              UNIVENTS
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/90 rounded-full text-brown-800 hover:bg-white shadow"
          >
            <X size={18} />
          </button>
          <span className="absolute bottom-4 left-4 bg-brown-800 text-vanilla text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
            {event.category}
          </span>
        </div>

        <div className="p-6 md:p-8 space-y-4">
          <h2 className="text-2xl font-bold text-brown-800">{event.title}</h2>
          <div className="flex flex-wrap gap-4 text-xs font-mono text-brown-700">
            <span className="flex items-center gap-1.5"><Calendar size={14} className="text-cherry" /> {event.date || 'TBA'}</span>
            <span className="flex items-center gap-1.5"><Clock size={14} className="text-cherry" /> {formatEventTimeRange(event.startTime, event.endTime)}</span>
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-cherry" /> {event.venue || 'TBA'}</span>
          </div>
          <p className="text-sm text-brown-600 leading-relaxed">{event.description}</p>

          {event.registrationClosed ? (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <Lock size={16} /> Participant entry has been closed by the organizer.
            </div>
          ) : event.registrationUrl ? (
            <div className="p-4 rounded-2xl bg-cream-100 border border-cream-200 space-y-3">
              <p className="text-[11px] font-bold font-mono uppercase tracking-widest text-brown-800">
                Application / Registration Form URL
              </p>
              <p className="text-xs font-mono text-brown-700 break-all">{event.registrationUrl}</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-5 bg-cherry text-vanilla rounded-full font-bold uppercase tracking-wider text-xs text-center hover:bg-brown-600 transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink size={15} /> Open Apply Form
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="py-3 px-5 bg-white border border-cream-200 text-brown-800 rounded-full font-bold uppercase tracking-wider text-xs hover:bg-cream-200/50 transition-colors flex items-center gap-1.5"
                >
                  {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy URL</>}
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2">
              <Link
                to="/login"
                className="block w-full py-3 bg-brown-800 text-cream-100 rounded-full font-bold uppercase tracking-wider text-xs text-center hover:bg-brown-600 transition-colors"
              >
                Log In to Register on Portal
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const WhyUniVents = () => (
  <section className="py-24 bg-white border-y border-cream-200 px-4">
    <div className="max-w-7xl mx-auto text-center">
      <h2 className="text-4xl font-black text-brown-800 mb-16 tracking-tight">Why UniVents?</h2>
      <div className="grid md:grid-cols-4 gap-8">
        {[
          { title: "Easy Registration", desc: "Register for university events in seconds with one click.", icon: <CheckCircle className="text-brown-400 mx-auto mb-4" size={40} /> },
          { title: "Digital Event Pass", desc: "Receive a secure digital QR pass after successful registration.", icon: <Ticket className="text-brown-400 mx-auto mb-4" size={40} /> },
          { title: "Quick Check-In", desc: "Use QR scanning for lightning-fast event attendance.", icon: <Monitor className="text-brown-400 mx-auto mb-4" size={40} /> },
          { title: "Digital Certificates", desc: "Access and verify certificates after successfully attending.", icon: <Shield className="text-brown-400 mx-auto mb-4" size={40} /> }
        ].map((f, i) => (
          <div key={i} className="p-6">
            {f.icon}
            <h3 className="text-xl font-bold text-brown-800 mb-3">{f.title}</h3>
            <p className="text-brown-800/70 font-medium">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const BrowseCategories = () => {
  const cats = [
    { name: 'Technical', icon: <Monitor size={32} /> },
    { name: 'Cultural', icon: <Music size={32} /> },
    { name: 'Sports', icon: <Trophy size={32} /> },
    { name: 'Workshop', icon: <Wrench size={32} /> },
    { name: 'Hackathon', icon: <Terminal size={32} /> },
    { name: 'Seminar', icon: <Mic size={32} /> },
    { name: 'Competition', icon: <Award size={32} /> },
    { name: 'Club Events', icon: <Compass size={32} /> },
  ];

  return (
    <section className="py-24 px-4 max-w-7xl mx-auto">
      <h2 className="text-4xl font-black text-brown-800 mb-12 text-center tracking-tight">Endless Possibilities</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {cats.map((c) => (
          <div key={c.name} className="bg-white border border-cream-200 p-8 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-brown-400 hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="text-brown-400 group-hover:text-brown-600 transition-colors">{c.icon}</div>
            <span className="text-brown-800 font-bold uppercase tracking-widest text-xs text-center">{c.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

const CTAs = () => (
  <section className="py-24 px-4 max-w-7xl mx-auto grid md:grid-cols-2 gap-8">
    <div className="bg-brown-800 rounded-3xl p-12 text-center flex flex-col items-center justify-center shadow-xl border border-brown-600/30">
      <h2 className="text-3xl font-black text-cream-100 mb-4">Are you a Student?</h2>
      <p className="text-brown-200 mb-8 max-w-sm">Find your next event, register, participate and build your campus experience.</p>
      <Link to="/register" className="px-8 py-3 bg-cream-100 text-brown-800 font-bold uppercase tracking-widest rounded-full hover:bg-white transition-colors shadow-lg hover:-translate-y-1">Create an Account</Link>
    </div>
    <div className="bg-white border-2 border-cream-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center shadow-xl">
      <h2 className="text-3xl font-black text-brown-800 mb-4">Already signed up?</h2>
      <p className="text-brown-800/70 mb-8 max-w-sm font-medium">Head back to your dashboard to manage your events and registrations.</p>
      <Link to="/login" className="px-8 py-3 bg-brown-800 text-cream-100 font-bold uppercase tracking-widest rounded-full hover:bg-brown-600 transition-colors shadow-lg hover:-translate-y-1">Login to Portal</Link>
    </div>
  </section>
);

const Home = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const eventsList = await eventsApi.listApproved();
        setEvents(eventsList);
      } catch (err) {
        console.warn("Events fetch failed.", err);
      }
    };

    fetchHomeData();
    const interval = setInterval(fetchHomeData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-cream-100 min-h-screen font-sans">
      <HeroSection events={events} onSelectEvent={setSelectedEvent} />
      <FeaturedEvent events={events} onSelectEvent={setSelectedEvent} />
      <WhyUniVents />
      <BrowseCategories />
      <CTAs />
      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
};

export default Home;
