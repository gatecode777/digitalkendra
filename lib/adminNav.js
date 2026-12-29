import { slugify } from './slug';

const serviceLabels = [
  { icon: 'idCard', label: 'New Pan Card Apply', href: `/admin/services/${slugify('New Pan Card Apply')}` },
  { icon: 'fingerprint', label: 'Aadhaar via Finger', href: '/admin/aadhaar/apply' },
  { icon: 'fingerprint', label: 'Aadhaar via otp', href: `/admin/services/${slugify('Aadhaar via otp')}` },
  { icon: 'phone', label: 'Nsdl Account Opening', href: `/admin/services/${slugify('Nsdl Account Opening')}` },
  { icon: 'userPlus', label: 'Birth Certificate', href: `/admin/services/${slugify('Birth Certificate')}` },
  { icon: 'edit', label: 'Marksheet Print', href: `/admin/services/${slugify('Marksheet Print')}` },
  { icon: 'printer', label: 'Manual Print Services', href: `/admin/services/${slugify('Manual Print Services')}` },
  { icon: 'search', label: 'Find Services', href: `/admin/services/${slugify('Find Services')}` },
  { icon: 'fileCheck', label: 'Ayushman Services', href: `/admin/services/${slugify('Ayushman Services')}` },
  { icon: 'bank', label: 'RTPS Services', href: `/admin/services/${slugify('RTPS Services')}` },
  { icon: 'settings', label: 'Biometric Device', href: `/admin/services/${slugify('Biometric Device')}` }
];

export const nav = [
  { label: 'Dashboard', icon: 'home', href: '/admin' },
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
      { icon: 'lock', label: 'Password Reset', href: '/admin/change-password' },
      { icon: 'dollar', label: 'Withdrawal Requests', href: '/admin/users/withdrawals' }
    ]
  },
  {
    label: 'Balance',
    icon: 'wallet',
    children: [
      { icon: 'plusCircle', label: 'ADD BALANCE', href: '/admin/balance/add' },
      { icon: 'rotate', label: 'Balance History', href: '/admin/balance/history' },
      { icon: 'dollar', label: 'Balance Withdrawal', href: '/admin/balance/withdrawal' }
    ]
  },
  { label: 'All Services', icon: 'grid', children: serviceLabels },
  {
    label: 'ADMIN REPORT',
    icon: 'barChart',
    children: [
      { icon: 'fingerprint', label: 'New Pan Card Apply', href: '/admin/reports/new-pan-card-apply' },
      { icon: 'fingerprint', label: 'AADHAR SERVICES', href: '/admin/aadhaar/list' },
      { icon: 'fingerprint', label: 'Nsdl Account Opening', href: '/admin/reports/nsdl-account-opening' },
      { icon: 'stroller', label: 'BIRTH SERVICES', href: '/admin/reports/birth-services' },
      { icon: 'fileSign', label: 'MARKSHEET PRINT', href: '/admin/reports/marksheet-print' },
      { icon: 'award', label: 'Menual Print Services', href: '/admin/reports/menual-print-services' },
      { icon: 'searchPin', label: 'Find Services', href: '/admin/reports/find-services' },
      { icon: 'lineChart', label: 'Aayushman Services', href: '/admin/reports/aayushman-services' },
      { icon: 'lineChart', label: 'RTPS Services', href: '/admin/reports/rtps-services' }
    ]
  },
  { label: 'WEBSITE SETTING', icon: 'settings', href: '/admin/website-setting' },
  {
    label: 'SERVICE PRICE MANAGEMENT',
    icon: 'tag',
    children: [
      { icon: 'tag', label: 'Manage Service Prices', href: '/admin/price-management' },
      { icon: 'clock', label: 'Price Change Activity Log', href: '/admin/price-management/history' }
    ]
  },
  { label: 'DOWNLOAD DRIVER', icon: 'download', href: '/admin/driver/download' }
];

// A registered user sees only these, and adds money by paying the QR instead of crediting a wallet.
export const userNav = nav
  .filter((n) => ['Dashboard', 'Balance', 'All Services', 'DOWNLOAD DRIVER'].includes(n.label))
  .map((n) => (n.label === 'Balance'
    ? { ...n, children: n.children.map((c) => (c.href === '/admin/balance/add' ? { ...c, href: '/admin/add-fund' } : c)) }
    : n))
  .concat({ label: 'User Complaint', icon: 'messageSquare', href: '/admin/complaint' });

const userPages = ['/admin', '/admin/profile', '/admin/add-fund', '/admin/activate', '/admin/balance/history', '/admin/balance/withdrawal', '/admin/software-recharge', '/admin/software-requests', '/admin/change-password', '/admin/complaint'];
const userSections = ['/admin/driver/', '/admin/aadhaar/', '/admin/services/', '/admin/requests/', '/admin/pan/'];

export const userMayOpen = (path) => userPages.includes(path) || userSections.some((s) => path.startsWith(s));
