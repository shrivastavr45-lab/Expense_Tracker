import { format, parseISO } from 'date-fns';

export const formatCurrency = (amount, currency = 'USD') => {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, minimumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (date) => {
  if (!date) return '—';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM d, yyyy');
};

export const formatDateInput = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
};

export const formatPercent = (value) =>
  `${Number(value).toFixed(1)}%`;

export const getMonthLabel = (month, year) => {
  const d = new Date(year, month - 1);
  return format(d, 'MMM yyyy');
};

export const truncate = (str, n = 30) =>
  str && str.length > n ? str.slice(0, n) + '…' : str;
