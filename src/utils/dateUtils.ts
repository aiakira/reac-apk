import { format, formatDistanceToNow, parseISO, subDays, subHours } from 'date-fns';

// Format timestamp to readable string
export const formatTimestamp = (timestamp: string): string => {
  try {
    const date = parseISO(timestamp);
    return format(date, 'MMM dd, yyyy HH:mm');
  } catch (error) {
    return timestamp;
  }
};

// Format timestamp to relative time (e.g., "2 minutes ago")
export const formatRelativeTime = (timestamp: string): string => {
  try {
    const date = parseISO(timestamp);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch (error) {
    return timestamp;
  }
};

// Format timestamp to time only
export const formatTime = (timestamp: string): string => {
  try {
    const date = parseISO(timestamp);
    return format(date, 'HH:mm');
  } catch (error) {
    return timestamp;
  }
};

// Format timestamp to date only
export const formatDate = (timestamp: string): string => {
  try {
    const date = parseISO(timestamp);
    return format(date, 'MMM dd, yyyy');
  } catch (error) {
    return timestamp;
  }
};

// Check if timestamp is older than specified minutes
export const isOlderThan = (timestamp: string, minutes: number): boolean => {
  try {
    const date = parseISO(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = diffMs / (1000 * 60);
    return diffMinutes > minutes;
  } catch (error) {
    return false;
  }
};

// Get date range for time period
export const getDateRange = (period: '24h' | '7d' | '30d'): { startDate: string; endDate: string } => {
  const endDate = new Date();
  let startDate: Date;

  switch (period) {
    case '24h':
      startDate = subHours(endDate, 24);
      break;
    case '7d':
      startDate = subDays(endDate, 7);
      break;
    case '30d':
      startDate = subDays(endDate, 30);
      break;
    default:
      startDate = subHours(endDate, 24);
  }

  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

// Format date to ISO string for API
export const toISOString = (date: Date): string => {
  return date.toISOString();
};
