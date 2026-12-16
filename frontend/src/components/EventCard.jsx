import React, { useState } from 'react';
import { Bookmark, Calendar, Check, ExternalLink, Lock, MapPin, Ticket, Users } from 'lucide-react';
import { format } from 'date-fns';
import { formatEventTimeRange, safeExternalUrl } from '../utils/format';
import { useAuth } from '../context/AuthContext';

const EventCard = ({
  event,
  isRegistered = false,
  isSaved = false,
  onToggleRegister,
  onToggleSave,
  busy = false,
  compact = false,
}) => {
  const { userData } = useAuth();
  const dateStr = event.date ? format(new Date(event.date), 'MMMM d, yyyy') : 'TBA';
  const safeFormUrl = safeExternalUrl(event.registrationUrl);
  const hasForm = Boolean(safeFormUrl);
  const storageKey = `univents_form_opened_${userData?.id || 'guest'}_${event.id}`;

  const [formOpened, setFormOpened] = useState(
    () => hasForm && typeof window !== 'undefined' && localStorage.getItem(storageKey) === 'true'
  );
  const [showConfirmBox, setShowConfirmBox] = useState(false);
  const [formChecked, setFormChecked] = useState(false);
  const [gateHint, setGateHint] = useState('');

  const handleOpenForm = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, 'true');
    }
    setFormOpened(true);
    setGateHint('');
  };

  const handleRegisterClick = () => {
    if (isRegistered) {
      onToggleRegister(event.id, true);
      return;
    }
    if (hasForm) {
      if (!formOpened) {
        setGateHint('Please open and fill the Apply Form above first.');
        return;
      }
      setGateHint('');
      setFormChecked(false);
      setShowConfirmBox(true);
      return;
    }
    onToggleRegister(event.id, false, { formConfirmed: false });
  };

  const handleConfirmRegistration = async () => {
    if (!formChecked) return;
    setShowConfirmBox(false);
    setFormChecked(false);
    await onToggleRegister(event.id, false, { formConfirmed: true });
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md border border-cream-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full group">
      <div className={`relative ${compact ? 'h-36' : 'h-48'} overflow-hidden bg-cream-200`}>
        {event.posterUrl ? (
          <img
            src={event.posterUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-black text-2xl text-brown-800/20">
            UNIVENTS
          </div>
        )}

        {onToggleSave && (
          <div className={`absolute ${compact ? 'top-2.5 right-2.5' : 'top-4 right-4'}`}>
            <button
              type="button"
              disabled={busy}
              onClick={() => onToggleSave(event.id, isSaved)}
              title={isSaved ? 'Remove from saved' : 'Save event'}
              className={`${compact ? 'p-1.5' : 'p-2'} rounded-full shadow-sm transition-colors ${
                isSaved
                  ? 'bg-cherry text-vanilla'
                  : 'bg-white/90 backdrop-blur text-brown-800 hover:text-cherry hover:bg-white'
              }`}
            >
              <Bookmark size={compact ? 15 : 18} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>
        )}

        <div className={`absolute ${compact ? 'bottom-2.5 left-2.5 gap-1.5' : 'bottom-4 left-4 gap-2'} flex flex-wrap`}>
          <span className={`bg-brown-800/90 backdrop-blur text-cream-100 ${compact ? 'text-[10px] px-2.5 py-0.5' : 'text-xs px-3 py-1'} font-bold uppercase tracking-wider rounded-full`}>
            {event.category || 'General'}
          </span>
          {event.featured && (
            <span className={`bg-cherry/90 backdrop-blur text-vanilla ${compact ? 'text-[10px] px-2.5 py-0.5' : 'text-xs px-3 py-1'} font-bold uppercase tracking-wider rounded-full`}>
              Featured
            </span>
          )}
          {event.registrationClosed && (
            <span className={`bg-gray-900/90 backdrop-blur text-white ${compact ? 'text-[10px] px-2.5 py-0.5' : 'text-xs px-3 py-1'} font-bold uppercase tracking-wider rounded-full`}>
              Entries Closed
            </span>
          )}
        </div>
      </div>

      <div className={`${compact ? 'p-4' : 'p-6'} flex flex-col flex-grow`}>
        <h3 className={`${compact ? 'text-base mb-1' : 'text-xl mb-2'} font-bold text-brown-800 line-clamp-2 leading-tight`}>
          {event.title}
        </h3>
        <p className={`${compact ? 'text-xs mb-3' : 'text-sm mb-4'} text-brown-600 line-clamp-2`}>{event.description}</p>

        <div className={compact ? 'space-y-1.5 mb-3.5' : 'space-y-2 mb-6'}>
          <div className={`flex items-center text-brown-800/70 ${compact ? 'text-xs' : 'text-sm'} font-medium`}>
            <Calendar size={compact ? 14 : 16} className="mr-2 text-brown-600 shrink-0" />
            <span>{dateStr} • {formatEventTimeRange(event.startTime, event.endTime)}</span>
          </div>
          <div className={`flex items-center text-brown-800/70 ${compact ? 'text-xs' : 'text-sm'} font-medium line-clamp-1`}>
            <MapPin size={compact ? 14 : 16} className="mr-2 text-brown-600 shrink-0" />
            <span>{event.venue || 'TBA'}</span>
          </div>
          <div className={`flex items-center text-brown-800/70 ${compact ? 'text-xs' : 'text-sm'} font-medium`}>
            <Users size={compact ? 14 : 16} className="mr-2 text-brown-600 shrink-0" />
            <span>
              {event.registrationCount || 0} / {event.capacity || '∞'} registered
            </span>
          </div>
        </div>

        {(onToggleRegister || safeFormUrl || event.registrationClosed) && (
          <div className={`mt-auto ${compact ? 'pt-3 space-y-1.5' : 'pt-4 space-y-2'} border-t border-cream-200`}>
            {safeFormUrl && !event.registrationClosed && (
              <a
                href={safeFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenForm}
                className={`w-full ${compact ? 'py-2 text-[11px]' : 'py-2.5 text-xs'} rounded-xl bg-cherry text-vanilla font-bold uppercase tracking-wider hover:bg-brown-600 transition-colors flex items-center justify-center gap-2`}
              >
                <ExternalLink size={14} /> Open Apply Form
              </a>
            )}
            {onToggleRegister && (
              <>
                {gateHint && !isRegistered && (
                  <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 text-center">
                    {gateHint}
                  </p>
                )}

                {showConfirmBox && !isRegistered ? (
                  <div className="p-2.5 rounded-xl bg-cream-100 border border-cream-200 space-y-2">
                    <label className="flex items-start gap-2 text-[11px] font-semibold text-brown-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formChecked}
                        onChange={(e) => setFormChecked(e.target.checked)}
                        className="mt-0.5 accent-cherry"
                      />
                      <span>I have completed and submitted the Apply Form above.</span>
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={!formChecked || busy}
                        onClick={handleConfirmRegistration}
                        className="flex-1 py-1.5 rounded-lg bg-brown-800 text-vanilla text-[10px] font-bold uppercase tracking-wider hover:bg-brown-600 disabled:opacity-40 cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowConfirmBox(false);
                          setFormChecked(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-cream-200 text-brown-800 text-[10px] font-bold uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busy || (event.registrationClosed && !isRegistered)}
                    onClick={handleRegisterClick}
                    className={`w-full ${compact ? 'py-2 text-[11px]' : 'py-3 text-xs'} rounded-xl font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                      isRegistered
                        ? 'bg-green-100 text-green-800 hover:bg-red-100 hover:text-red-700'
                        : event.registrationClosed
                        ? 'bg-gray-200 text-gray-700'
                        : hasForm && !formOpened
                        ? 'bg-cream-200 text-brown-800/70 hover:bg-cream-200/80'
                        : 'bg-brown-800 text-cream-100 hover:bg-brown-600'
                    }`}
                  >
                    {isRegistered ? (
                      <>
                        <Check size={15} /> Registered (Click to Cancel)
                      </>
                    ) : event.registrationClosed ? (
                      <>
                        <Lock size={15} /> Entries Closed
                      </>
                    ) : hasForm && !formOpened ? (
                      <>
                        <Lock size={14} /> Fill Apply Form First
                      </>
                    ) : hasForm ? (
                      <>
                        <Ticket size={15} /> Confirm Registration
                      </>
                    ) : (
                      <>
                        <Ticket size={15} /> Register Now
                      </>
                    )}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;
