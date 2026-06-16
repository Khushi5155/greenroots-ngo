export const SKILLS = [
  'Web development', 'Teaching', 'Medical / health', 'Data analysis',
  'Content writing', 'Photography', 'Logistics', 'Counselling',
  'Project management', 'Graphic design', 'Legal / policy', 'Language / translation',
];

export const INTERESTS = [
  'Environment', 'Education & youth', 'Healthcare',
  'Women empowerment', 'Disaster relief', 'Rural development',
];

export const AVAILABILITY = [
  'Weekends', 'Weekday evenings', 'Full-time (summer)', 'Remote only', 'Flexible',
];

export const DOMAINS = [
  'Environment', 'Education', 'Healthcare', 'Women Empowerment', 'Disaster Relief', 'Other',
];

export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
};

export const formatMonth = (year, month) => {
  return new Date(year, month - 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
};

export const domainColor = (domain) => {
  const map = {
    Environment:       'badge-green',
    Education:         'badge-green',
    Healthcare:        'badge-amber',
    'Women Empowerment': 'badge-amber',
    'Disaster Relief': 'badge-red',
    Other:             'badge-gray',
  };
  return map[domain] || 'badge-gray';
};

export const statusBadge = (status) => {
  const map = {
    approved:  'badge-green',
    active:    'badge-green',
    completed: 'badge-green',
    pending:   'badge-amber',
    upcoming:  'badge-amber',
    rejected:  'badge-red',
    cancelled: 'badge-red',
    suspended: 'badge-red',
    draft:     'badge-gray',
  };
  return map[status] || 'badge-gray';
};

export const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const avatarColor = (name = '') => {
  const colors = [
    'bg-green-50 text-green-900',
    'bg-amber-50 text-amber-700',
    'bg-blue-50 text-blue-800',
    'bg-purple-50 text-purple-800',
    'bg-teal-50 text-teal-800',
  ];
  return colors[name.charCodeAt(0) % colors.length];
};
