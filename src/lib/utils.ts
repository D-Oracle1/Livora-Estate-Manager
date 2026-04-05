import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

// Tailwind class merger
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency (NGN)
export function formatCurrency(amount: number, currency = 'NGN'): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format date
export function formatDate(dateString: string, fmt = 'MMM d, yyyy'): string {
  return format(new Date(dateString), fmt);
}

// Relative time
export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  if (isToday(date)) return formatDistanceToNow(date, { addSuffix: true });
  if (isYesterday(date)) return `Yesterday at ${format(date, 'h:mm a')}`;
  return format(date, 'MMM d, yyyy');
}

// Generate initials from name
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Full name
export function getFullName(profile: { first_name: string; last_name: string }): string {
  return `${profile.first_name} ${profile.last_name}`;
}

// Generate anonymous alias for community posts
export function generateAnonymousAlias(unitNumber: string, blockName?: string): string {
  const blockPart = blockName ? `${blockName}, ` : '';
  return `Resident of ${blockPart}Unit ${unitNumber}`;
}

// Truncate text
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

// Get status color
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // Maintenance
    open: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    assigned: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    in_progress: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    resolved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    closed: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
    // Payments
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    waived: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    partial: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    // Visitors
    expected: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    checked_in: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    checked_out: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    denied: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    expired: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500',
    // Apartments
    occupied: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    vacant: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    maintenance: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    // Alerts
    info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };
  return colors[status] ?? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
}

// Get priority color
export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    low: 'text-green-600 dark:text-green-400',
    medium: 'text-yellow-600 dark:text-yellow-400',
    high: 'text-orange-600 dark:text-orange-400',
    urgent: 'text-red-600 dark:text-red-400',
  };
  return colors[priority] ?? 'text-gray-600';
}

// Slugify
export function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
}

// Generate unique QR code payload
export function generateQRPayload(visitorId: string, secret: string): string {
  return `ESTATEOS:VISITOR:${visitorId}:${secret}`;
}

// Parse QR payload
export function parseQRPayload(payload: string): { visitorId: string; secret: string } | null {
  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== 'ESTATEOS' || parts[1] !== 'VISITOR') return null;
  return { visitorId: parts[2], secret: parts[3] };
}

// Debounce
export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Format file size
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Pluralize
export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

// Get role label
export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    admin: 'Administrator',
    resident: 'Resident',
    technician: 'Technician',
    security: 'Security Guard',
  };
  return labels[role] ?? role;
}

// Get role badge color
export function getRoleBadgeColor(role: string): string {
  const colors: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    resident: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    technician: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    security: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };
  return colors[role] ?? 'bg-gray-100 text-gray-700';
}
