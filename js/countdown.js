/**
 * Live countdown to January 1, 2027 at 00:00:00 in the VISITOR'S local timezone.
 * Never assumes Spain or any fixed offset. After midnight, returns isPast=true.
 */
export function getNewYear2027Target() {
  // Using numeric Date constructor creates local midnight automatically
  return new Date(2027, 0, 1, 0, 0, 0, 0);
}

export function getCountdownSnapshot(targetDate = getNewYear2027Target()) {
  const now = new Date();
  const diffMs = targetDate.getTime() - now.getTime();

  if (diffMs <= 0) {
    return {
      isPast: true,
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      timezone: getVisitorTimezone(),
    };
  }

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    isPast: false,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    timezone: getVisitorTimezone(),
  };
}

export function getVisitorTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  } catch {
    return 'Local Time';
  }
}

export function startCountdown(onTick) {
  const target = getNewYear2027Target();
  const update = () => onTick(getCountdownSnapshot(target));
  update();
  const timerId = window.setInterval(update, 1000);
  return () => window.clearInterval(timerId);
}
