// A due date is a calendar day. It is stored as midnight UTC, so it is also read and shown in UTC.
const DAY = 24 * 60 * 60 * 1000;

const format = (date, options) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(date);

// Midnight UTC of the day on the user's own calendar.
export function today() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export const daysAgo = (count) => new Date(today() - count * DAY);

export const monthOf = (date) => format(date, { month: 'short' });
export const dayOf = (date) => format(date, { day: 'numeric' });
export const weekdayOf = (date) => format(date, { weekday: 'long' });
export const longDate = (date) => format(date, { month: 'long', day: 'numeric', year: 'numeric' });

export const isOverdue = (task) =>
  !task.isCompleted && task.dueDate !== null && new Date(task.dueDate) < today();

export function dueLabel(task) {
  if (!task.dueDate) return 'No due date';
  const date = new Date(task.dueDate);
  const days = Math.round((date - today()) / DAY);
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days === -1 && !task.isCompleted) return 'Was due yesterday';
  return `${isOverdue(task) ? 'Was due' : 'Due'} ${longDate(date)}`;
}
