// Pages under the Admin Report menu, keyed by slug.
// layout: "simple" = round icon cards, "banner" = title over a picture,
// "dashed" = dashed round icon cards, "table" = an empty applications table.
// To use a real picture on a card, put the file in /public and add img: '/file.png'.
const card = (name, buttons, look) => ({ name, buttons, ...look });

const statusButtons = ['Pending', 'Success', 'Reject'];
const aadhaar = (name, icon, color, service) => card(`Admin Report ${name}`, statusButtons, { icon, color, service });
const list = (name, look) => card(name, ['List'], look);
const pending = (name) => card(name, ['Pending List', 'Success List'], { icon: 'heart', color: '#15803d' });

const aayushman = {
  layout: 'dashed',
  cards: [
    card('Aayushman Verification', ['Aayushman List'], { icon: 'heart', color: '#15803d' }),
    card('Femily ID Verification', ['Femily ID List'], { icon: 'users', color: '#15803d' }),
    card('Agristak status', ['Pdf List'], { icon: 'fileCheck', color: '#15803d' }),
    card('Agristak Verification', ['List'], { icon: 'shield', color: '#15803d' }),
    pending('Add Member'),
    pending('Approve Card'),
    pending('Disable Card'),
    pending('HHID Apply'),
    pending('Without List Data')
  ]
};

export const reportPages = {
  'new-pan-card-apply': {
    layout: 'simple',
    cards: [
      card('Pan Card List', ['List'], { icon: 'idCard', color: '#4338ca', href: '/admin/pan/list' }),
      card('Pan Card Status Chek', ['Click here'], { icon: 'search', color: '#ea580c', href: '/admin/pan/status' })
    ]
  },
  'aadhar-services': {
    layout: 'banner',
    cards: [
      aadhaar('Mobile & Email Update', 'phone', '#2563eb', 'Mobile & Email Update'),
      aadhaar('Child Enrollment (0-5 Yrs)', 'userPlus', '#ca8a04', 'Child Enrollment (0-5 Yrs)'),
      aadhaar('Biometric Update', 'fingerprint', '#b91c1c', 'Aadhar Biometric Update'),
      aadhaar('Address Update', 'home', '#0f766e', 'Aadhar Address Update'),
      aadhaar('New 18 Enrollment', 'userPlus', '#dc2626', 'New Enrollment (5-18 Yrs)'),
      aadhaar('DOB Update', 'clock', '#1d4ed8', 'Aadhar DOB Update'),
      aadhaar('Name Update', 'edit', '#ea580c', 'Aadhar Name Update'),
      aadhaar('LimitCross DOB Update', 'shield', '#be123c', 'Aadhar LimitCross'),
      aadhaar('Gender Update', 'userCircle', '#3730a3', 'Aadhar Gender Update')
    ]
  },
  'nsdl-account-opening': {
    layout: 'table',
    title: 'Admin Panel - Bank Account Requests',
    group: 'Nsdl Account Opening'
  },
  'birth-services': {
    layout: 'banner',
    cards: [
      list('Birth Certificate Manaul Print', { icon: 'fileText', color: '#0369a1', service: 'New Birth Certificate' }),
      list('Death Certificate Manaul Print', { icon: 'fileText', color: '#475569', service: 'New Death Certificate' })
    ]
  },
  'marksheet-print': {
    layout: 'banner',
    cards: [
      list('RAJASTHAN MARKSHEET', { badge: 'RBSE', color: '#7c2d12', service: 'Rajasthan Marksheet' }),
      list('WEST BENGAL MARKSHEET', { badge: 'WEST BENGAL', color: '#1e3a8a', service: 'West Bengal Marksheet' }),
      list('ODISHA MARKSHEET', { badge: 'ODISHA BOARD', color: '#334155', service: 'Odisha Marksheet' }),
      list('CBSE MARKSHEET', { badge: 'CBSE BOARD', color: '#c2410c', service: 'CBSE Marksheet' })
    ]
  },
  'menual-print-services': {
    layout: 'banner',
    cards: [
      list('TEC CERTIFICATE', { badge: 'TEC', color: '#4338ca', service: 'TEC Certificate' }),
      list('GUJARAT TRIBE CERTIFICATE', { icon: 'fileText', color: '#15803d', service: 'Gujarat Tribe Certificate' }),
      list('COMPUTER CERTIFICATE', { icon: 'fileCheck', color: '#0369a1', service: 'Computer Certificate' }),
      list('NIOS CERTIFICATE', { badge: 'NIOS', color: '#3730a3', service: 'NIOS Certificate' }),
      list('PASSPORT SERVICE', { icon: 'idCard', color: '#1e293b', service: 'Passport Service' }),
      list('LL EXAM SERVICE', { badge: 'LL Test Online', color: '#b91c1c', service: 'LL Exam Service' }),
      list('NSEIT TRIBE CERTIFICATE', { badge: 'NSEIT', color: '#7e22ce', service: 'NSEIT Tribe Certificate' })
    ]
  },
  'find-services': {
    layout: 'dashed',
    cards: [
      card('Instant Aadhar to Pan Find', ['Pan Find List'], { icon: 'idCard' }),
      card('Instant Pan Verification', ['Pan Detail List'], { icon: 'fileCheck' }),
      card('Rc Pdf Download', ['Pdf List'], { icon: 'download' }),
      list('DL Pdf Download', { icon: 'creditCard' }),
      list('E-sharm Pdf Download', { icon: 'fileText' }),
      list('Voter Card Mobile Link', { icon: 'phone' }),
      list('Voter Card Original Pdf', { icon: 'idCard' }),
      list('Aadhar To Ration Card', { icon: 'repeat' }),
      list('Chalan Verification', { icon: 'shield' }),
      list('Aadhar Advance Services', { icon: 'fingerprint' })
    ]
  },
  'aayushman-services': aayushman,
  'rtps-services': { layout: 'message', title: 'RTPS Services', message: 'No RTPS records to show.' }
};
