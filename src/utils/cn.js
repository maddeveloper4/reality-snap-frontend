import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price) {
  if (!price) return '₹0';
  if (price >= 10000000) return `₹${(price / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

export function formatArea(area, unit = 'sqft') {
  return `${area?.toLocaleString('en-IN')} ${unit}`;
}

export function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count > 0) return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
}
