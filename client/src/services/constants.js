export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
];

export const JOB_TYPES = ['Internship', 'Full-time'];

export const STATUS_COLORS = {
  Applied: { bg: '#eff6ff', text: '#1d4ed8', bar: '#3b82f6' },
  Assessment: { bg: '#fffbeb', text: '#b45309', bar: '#f59e0b' },
  Interview: { bg: '#f5f3ff', text: '#6d28d9', bar: '#8b5cf6' },
  Offer: { bg: '#ecfdf5', text: '#047857', bar: '#10b981' },
  Rejected: { bg: '#fef2f2', text: '#b91c1c', bar: '#ef4444' },
};

export const getTodayLocalInputDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDate = (dateValue, { utc = true } = {}) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(utc ? { timeZone: 'UTC' } : {}),
  });
};

export const toInputDate = (dateValue) => {
  if (dateValue === undefined || dateValue === null || dateValue === '') {
    return getTodayLocalInputDate();
  }
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().split('T')[0];
};
