import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns';

export const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '0m';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  } else if (minutes > 0) {
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  } else {
    return `${remainingSeconds}s`;
  }
};

export const formatTime = (dateString) => {
  if (!dateString) return '';
  const date = parseISO(dateString);
  return format(date, 'HH:mm');
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = parseISO(dateString);
  
  if (isToday(date)) {
    return 'Today';
  } else if (isYesterday(date)) {
    return 'Yesterday';
  } else {
    return format(date, 'MMM d, yyyy');
  }
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '';
  const date = parseISO(dateString);
  return format(date, 'MMM d, yyyy HH:mm');
};

export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const date = parseISO(dateString);
  return formatDistanceToNow(date, { addSuffix: true });
};

export const getCurrentTimeString = () => {
  return new Date().toISOString();
};

export const calculateDuration = (startTime, endTime) => {
  if (!startTime || !endTime) return 0;
  const start = parseISO(startTime);
  const end = parseISO(endTime);
  return Math.floor((end - start) / 1000);
};

export const formatPercentage = (value, total) => {
  if (!total || total === 0) return '0%';
  return `${((value / total) * 100).toFixed(1)}%`;
};
