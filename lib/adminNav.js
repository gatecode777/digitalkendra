import { slugify } from './slug';

const serviceLabels = [
  { icon: 'idCard', label: 'New Pan Card Apply' },
  { icon: 'fingerprint', label: 'Aadhaar via otp' },
  { icon: 'phone', label: 'Nsdl Account Opening' },
  { icon: 'userPlus', label: 'Birth Certificate' },
  { icon: 'edit', label: 'Marksheet Print' },
  { icon: 'printer', label: 'Manual Print Services' },
  { icon: 'search', label: 'Find Services' },
  { icon: 'fileCheck', label: 'Ayushman Services' },
  { icon: 'bank', label: 'RTPS Services' },
  { icon: 'settings', label: 'Biometric Device' },
  { icon: 'fileText', label: 'Birth Certificate Apply' },
  { icon: 'idCard', label: 'Driving License Apply' }
];

const serviceLinks = serviceLabels.map((s) => ({ ...s, href: `/admin/services/${slugify(s.label)}` }));

export const nav = [
  { label: 'Dashboard', icon: 'home', href: '/admin' },
  { label: 'All Requests', icon: 'list', href: '/admin/all-requests' },
  {
    label: 'Users',
    icon: 'users',
    children: [
      { icon: 'userPlus', label: 'Certificate Apply', href: '/admin/users/certificate-apply' },
      { icon: 'fileText', label: 'Certificate List', href: '/admin/users/certificate-list' },
      { icon: 'userPlus', label: 'Add User', href: '/admin/users/add' },
      { icon: 'list', label: 'User List', href: '/admin/users/list' },
      { icon: 'messageSquare', label: 'User Complaint', href: '/admin/users/complaints' },
      { icon: 'search', label: 'User Txn Find', href: '/admin/users/txn-find' },
      { icon: 'send', label: 'Balance Transfer', href: '/admin/users/balance-transfer' },
      { icon: 'clock', label: 'Recharge History', href: '/admin/users/recharge-history' },
      { icon: 'tag', label: 'Service Price List', href: '/admin/users/service-price-list' },
      { icon: 'dollar', label: 'Withdrawal Requests', href: '/admin/users/withdrawals' }
    ]
  },
  {
    label: 'Balance',
    icon: 'wallet',
    children: [
      { icon: 'plusCircle', label: 'Add Balance', href: '/admin/balance/add' },
      { icon: 'rotate', label: 'Balance History', href: '/admin/balance/history' },
      { icon: 'dollar', label: 'Balance Withdrawal', href: '/admin/balance/withdrawal' }
    ]
  },
  {
    label: 'Aadhaar Service',
    icon: 'fingerprint',
    children: [
      { icon: 'edit', label: 'Apply for Service', href: '/admin/aadhaar/apply' },
      { icon: 'list', label: 'Service List', href: '/admin/aadhaar/list' }
    ]
  },
  {
    label: 'Software Recharge',
    icon: 'download',
    children: [
      { icon: 'edit', label: 'Apply Recharge', href: '/admin/software-recharge' },
      { icon: 'list', label: 'Recharge Requests', href: '/admin/software-requests' }
    ]
  },
  { label: 'All Services', icon: 'grid', children: serviceLinks },
  {
    label: 'Admin Report',
    icon: 'barChart',
    children: [
      { icon: 'fingerprint', label: 'New Pan Card Apply', href: '/admin/reports/new-pan-card-apply' },
      { icon: 'fingerprint', label: 'Nsdl Account Opening', href: '/admin/reports/nsdl-account-opening' },
      { icon: 'stroller', label: 'BIRTH SERVICES', href: '/admin/reports/birth-services' },
      { icon: 'fileSign', label: 'MARKSHEET PRINT', href: '/admin/reports/marksheet-print' },
      { icon: 'award', label: 'Menual Print Services', href: '/admin/reports/menual-print-services' },
      { icon: 'searchPin', label: 'Find Services', href: '/admin/reports/find-services' },
      { icon: 'lineChart', label: 'Aayushman Services', href: '/admin/reports/aayushman-services' },
      { icon: 'lineChart', label: 'RTPS Services', href: '/admin/reports/rtps-services' }
    ]
  },
  { label: 'Website Setting', icon: 'settings', href: '/admin/website-setting' },
  {
    label: 'Driver',
    icon: 'download',
    children: [
      { icon: 'edit', label: 'Apply for Driver', href: '/admin/driver/apply' },
      { icon: 'list', label: 'Driver List', href: '/admin/driver/list' }
    ]
  }
];

// A registered user sees only these, and adds money by paying the QR instead of crediting a wallet.
export const userNav = nav
  .filter((n) => ['Dashboard', 'Balance', 'Aadhaar Service', 'Software Recharge', 'All Services', 'Driver'].includes(n.label))
  .map((n) => (n.label === 'Balance'
    ? { ...n, children: n.children.map((c) => (c.href === '/admin/balance/add' ? { ...c, href: '/admin/add-fund' } : c)) }
    : n))
  .concat({ label: 'User Complaint', icon: 'messageSquare', href: '/admin/complaint' });

const userPages = ['/admin', '/admin/profile', '/admin/add-fund', '/admin/activate', '/admin/balance/history', '/admin/balance/withdrawal', '/admin/software-recharge', '/admin/software-requests', '/admin/change-password', '/admin/complaint'];
const userSections = ['/admin/driver/', '/admin/aadhaar/', '/admin/services/', '/admin/requests/', '/admin/pan/'];

export const userMayOpen = (path) => userPages.includes(path) || userSections.some((s) => path.startsWith(s));
