// Pure helpers: no React or phone features, so they are easy to test.

export function formatTime(hour, minute) {
  const suffix = hour < 12 ? 'AM' : 'PM';
  const h = hour % 12 || 12;
  return `${h}:${String(minute).padStart(2, '0')} ${suffix}`;
}

// The time picker works with Date objects, so we convert our hour and minute.
export function toDate({ hour, minute }) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
}

// Returns text such as "Today at 9:00 PM", or null if every reminder is off.
export function describeNext(settings, now = new Date()) {
  const upcoming = Object.values(settings)
    .filter((reminder) => reminder.enabled)
    .map(({ hour, minute }) => {
      const when = new Date(now);
      when.setHours(hour, minute, 0, 0);
      // If that time has already passed today, the next one is tomorrow.
      if (when <= now) when.setDate(when.getDate() + 1);
      return when;
    })
    .sort((a, b) => a - b);

  if (upcoming.length === 0) return null;

  const next = upcoming[0];
  const day = next.getDate() === now.getDate() ? 'Today' : 'Tomorrow';
  return `${day} at ${formatTime(next.getHours(), next.getMinutes())}`;
}
