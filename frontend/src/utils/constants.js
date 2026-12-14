export const COMPLAINT_CATEGORIES = [
  'Road Damage / Potholes',
  'Garbage Collection',
  'Water Supply Issues',
  'Drainage and Sewage',
  'Streetlight Problems',
  'Traffic and Road Blockages',
  'Lake Pollution',
  'Public Safety',
  'Other Civic Issues',
];

export const COMPLAINT_STATUSES = [
  'Pending',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

export const COMPLAINT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const BENGALURU_ZONES = [
  { area: 'Koramangala', pincode: '560034' },
  { area: 'Indiranagar', pincode: '560038' },
  { area: 'Whitefield', pincode: '560066' },
  { area: 'HSR Layout', pincode: '560102' },
  { area: 'Jayanagar', pincode: '560041' },
  { area: 'Malleshwaram', pincode: '560003' },
  { area: 'Bellandur', pincode: '560103' },
  { area: 'Electronic City', pincode: '560100' },
  { area: 'Yelahanka', pincode: '560064' },
  { area: 'Rajajinagar', pincode: '560010' },
  { area: 'Marathahalli', pincode: '560037' },
  { area: 'Hebbal', pincode: '560024' },
];

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const resolveImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const serverOrigin = apiBase.replace(/\/api\/?$/, '');
  return `${serverOrigin}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

export const getRoleDashboardPath = (role) => {
  if (role === 'admin') return '/admin';
  if (role === 'official') return '/official';
  return '/citizen';
};

