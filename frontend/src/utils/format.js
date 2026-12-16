export function formatEventTime(timeStr) {
  if (!timeStr) return 'TBA';
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  let hour = Number(match[1]);
  const minute = match[2];
  const period = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${period}`;
}

export function formatEventTimeRange(startTime, endTime) {
  if (!startTime) return 'TBA';
  const startFormatted = formatEventTime(startTime);
  if (!endTime) return startFormatted;
  return `${startFormatted} – ${formatEventTime(endTime)}`;
}

export function isEventLiveNow(event) {
  if (!event || !event.date || !event.startTime) return false;
  const now = new Date();
  const todayStr = now.toLocaleDateString('en-CA');
  if (event.date !== todayStr) return false;

  const startMatch = String(event.startTime).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!startMatch) return false;
  const startMins = Number(startMatch[1]) * 60 + Number(startMatch[2]);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  if (nowMins < startMins) return false;

  if (event.endTime) {
    const endMatch = String(event.endTime).trim().match(/^(\d{1,2}):(\d{2})/);
    if (endMatch) {
      const endMins = Number(endMatch[1]) * 60 + Number(endMatch[2]);
      return nowMins < endMins;
    }
  }
  return true;
}

export function isEventEnded(event) {
  if (!event || !event.date) return false;
  const now = new Date();
  const todayStr = now.toLocaleDateString('en-CA');
  if (event.date < todayStr) return true;
  if (event.date > todayStr) return false;
  if (event.endTime) {
    const endMatch = String(event.endTime).trim().match(/^(\d{1,2}):(\d{2})/);
    if (endMatch) {
      const endMins = Number(endMatch[1]) * 60 + Number(endMatch[2]);
      const nowMins = now.getHours() * 60 + now.getMinutes();
      return nowMins >= endMins;
    }
  }
  return false;
}

export function safeExternalUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}
