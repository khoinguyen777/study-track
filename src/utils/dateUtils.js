export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const monthName = MONTHS[m - 1];
  return `${dayName}, ${monthName} ${d}, ${y}`;
}

export function formatCompactDate(dateKey) {
  const [y, m, d] = dateKey.split('-');
  return `${d}/${m}/${y.slice(-2)}`;
}

export function getDeadlineMeta(deadlineKey) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = deadlineKey.split('-').map(Number);
  const target = new Date(y, m - 1, d);

  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  let category = 'chill';
  if (diffDays <= 2) category = 'urgent';
  else if (diffDays <= 5) category = 'medium';

  let badgeText = `${diffDays}d left`;
  if (diffDays < 0) badgeText = `${Math.abs(diffDays)}d overdue`;
  else if (diffDays === 0) badgeText = 'Today';
  else if (diffDays === 1) badgeText = '1d left';

  return { category, diffDays, badgeText };
}

export function generateCalendarCells(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let startDayIndex = firstDayOfMonth.getDay() - 1;
  if (startDayIndex < 0) startDayIndex = 6;

  const cells = [];

  for (let i = 0; i < startDayIndex; i++) {
    cells.push({ type: 'empty', key: `empty-start-${i}` });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month, day);
    const dateKey = formatDateKey(dateObj);
    const dayOfWeek = DAYS_OF_WEEK[(startDayIndex + day - 1) % 7];

    cells.push({
      type: 'day',
      day,
      dayOfWeek,
      dateKey,
    });
  }

  return cells;
}
