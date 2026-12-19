// Card layout for each "All Services" dropdown page. Every card is a lawful, demo-only
// service tile the resident completes in person at the counter — nothing here looks up
// or edits another person's documents without them present.
export const serviceSubpages = {
  'New Pan Card Apply': [
    { name: 'New Pan Card and Correction', icon: 'idCard', color: '#2563eb', buttons: ['Apply Now'], href: '/admin/pan/apply' },
    { name: 'Pan Card List', icon: 'list', color: '#2563eb', buttons: ['List'], href: '/admin/pan/list' },
    { name: 'Pan Card Download', icon: 'download', color: '#2563eb', buttons: ['Click here'] },
    { name: 'Pan Card Status Chek', icon: 'search', color: '#2563eb', buttons: ['Click here'], href: '/admin/pan/status' }
  ],
  'Aadhaar via Finger': [
    { name: 'Mobile & Email Update', icon: 'phone', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'Child Enrollment (0-5 Yrs)', icon: 'userPlus', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'New Enrollment (5-18 Yrs)', icon: 'userPlus', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'Aadhar Address Update', icon: 'fileText', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'Aadhar DOB Update', icon: 'clock', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'Aadhar Biometric Update', icon: 'fingerprint', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'Aadhar LimitCross', icon: 'shield', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'Aadhar Name Update', icon: 'edit', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] },
    { name: 'Aadhar Gender Update', icon: 'userCircle', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] }
  ],
  'Aadhaar via otp': [],
  'Aadhaar Without OTP': [
    { name: 'Mobile Number Link Visit', icon: 'phone', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] }
  ],
  'Aadhaar Without Finger': [
    { name: 'Biometric Exception Request', icon: 'fingerprint', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] }
  ],
  'Aadhaar Without Document': [
    { name: 'Family Head Address Update', icon: 'users', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] }
  ],
  'Nsdl Account Opening': [
    { name: 'Airtel Payments Bank', icon: 'phone', color: '#dc2626', desc: 'Digital banking with attractive interest rates and cashback on recharges and bills.', tag: 'Zero Balance Account', buttons: ['Open Now'] },
    { name: 'Fino Payments Bank', icon: 'bank', color: '#ea580c', desc: 'Banking for everyone with micro-ATM services and easy cash deposits/withdrawals.', tag: '₹100 Minimum Balance', buttons: ['Open Now'] },
    { name: 'India Post Payments Bank', icon: 'bank', color: '#9d174d', desc: 'Accessible banking through post offices with no minimum balance requirement.', tag: 'Zero Balance Account', buttons: ['Open Now'] },
    { name: 'NSDL Payments Bank', icon: 'bank', color: '#1d4ed8', desc: 'Secure digital banking with a free virtual debit card and interest on savings.', tag: '₹250 Minimum Balance', buttons: ['Open Now'] },
    { name: 'Kotak Mahindra Bank', icon: 'bank', color: '#1e293b', desc: 'Full-service private sector bank with premium banking and investment options.', tag: '₹10,000 Minimum Balance', buttons: ['Open Now'] }
  ],
  'Birth Certificate': [
    { name: 'New Birth Certificate', icon: 'fileText', color: '#0f766e', buttons: ['New Apply', 'Pending List'] },
    { name: 'New Death Certificate', icon: 'fileText', color: '#475569', buttons: ['New Apply', 'Pending List'] }
  ],
  'Marksheet Print': [
    { name: 'Rajasthan Marksheet', badge: 'RBSE', color: '#7c2d12', buttons: ['New Apply', 'Pending List'] },
    { name: 'West Bengal Marksheet', badge: 'WB', color: '#1e3a8a', buttons: ['New Apply', 'Pending List'] },
    { name: 'Odisha Marksheet', badge: 'OD', color: '#334155', buttons: ['New Apply', 'Pending List'] },
    { name: 'CBSE Marksheet', badge: 'CBSE', color: '#c2410c', buttons: ['New Apply', 'Pending List'] }
  ],
  'Manual Print Services': [
    { name: 'TEC Certificate', badge: 'TEC', color: '#4338ca', buttons: ['New Apply', 'Pending List'] },
    { name: 'Gujarat Tribe Certificate', badge: 'GT', color: '#15803d', buttons: ['New Apply', 'Pending List'] },
    { name: 'Computer Certificate', icon: 'fileCheck', color: '#0369a1', buttons: ['New Apply', 'Pending List'] },
    { name: 'NIOS Certificate', badge: 'NIOS', color: '#0f766e', buttons: ['New Apply', 'Pending List'] },
    { name: 'Passport Service', icon: 'idCard', color: '#1e293b', buttons: ['New Apply', 'Pending List'] },
    { name: 'LL Exam Service', badge: 'LL', color: '#b91c1c', buttons: ['New Apply', 'Pending List'] },
    { name: 'NSEIT Tribe Certificate', badge: 'NSEIT', color: '#7e22ce', buttons: ['New Apply', 'Pending List'] }
  ],
  'Find Services': [
    { name: 'Instant Aadhar to Pan Find', icon: 'search', buttons: ['Find Now', 'Pan Find List'] },
    { name: 'Instant Pan Detials', icon: 'search', buttons: ['Find Now'] },
    { name: 'Rc Pdf Download', icon: 'download', buttons: ['Apply Now', 'Pdf List'] },
    { name: 'DL Pdf Download', icon: 'download', buttons: ['Apply Now', 'List'] },
    { name: 'E-sharm Pdf Download', icon: 'download', buttons: ['Apply Now', 'List'] },
    { name: 'Voter Card Mobile Link', icon: 'idCard', buttons: ['Apply Now', 'List'] },
    { name: 'Voter Card Original Pdf', icon: 'download', buttons: ['Apply Now', 'List'] },
    { name: 'Aadhar To Ration Card Pdf', icon: 'fileText', buttons: ['Apply Now', 'List'] },
    { name: 'Chalan Verification', icon: 'shield', buttons: ['Apply Now', 'List'] },
    { name: 'Domain IP Verification', icon: 'compass', buttons: ['Verify Now', 'Verification List'] },
    { name: 'Pin Code Verify', icon: 'search', buttons: ['Verify Now', 'Verification List'] },
    { name: 'DBT Farmer Certificate BR', icon: 'fileCheck', buttons: ['Apply Now', 'Certificate List'] },
    { name: 'Pan Aadhar Link Status', icon: 'idCard', buttons: ['Check Now', 'Status List'] },
    { name: 'RTPS Certificate BR', icon: 'settings', buttons: ['Apply Now', 'Certificate List'] },
    { name: 'UID to Jan Aadhar', icon: 'userCircle', buttons: ['Convert Now', 'Conversion List'] },
    { name: 'Jan Aadhar Status', icon: 'fileCheck', buttons: ['Check Now', 'Status List'] },
    { name: 'Jan Aadhar Member Verification', icon: 'users', buttons: ['Verify Now', 'Member List'] },
    { name: 'Jan Aadhar Pdf', icon: 'download', buttons: ['Download Now', 'Pdf List'] },
    { name: 'UAN 2 Aadhar Find e-sharm', icon: 'search', buttons: ['Find Now', 'Find List'] },
    { name: 'Pan Number by GST', icon: 'search', buttons: ['Find Now', 'GST List'] },
    { name: 'GST Advance', icon: 'barChart', buttons: ['Check Now', 'Advance List'] },
    { name: 'GST Verification', icon: 'fileCheck', buttons: ['Verify Now', 'Verification List'] },
    { name: 'Passport Verification', icon: 'idCard', buttons: ['Verify Now', 'Verification List'] },
    { name: 'Bank Verification', icon: 'bank', buttons: ['Verify Now', 'Verification List'] },
    { name: 'Aayushman Verification', icon: 'heart', buttons: ['Find Now', 'Aayushman List'] },
    { name: 'Family ID Verification', icon: 'userCircle', buttons: ['Find Now', 'Family ID List'] },
    { name: 'Agristak Status', icon: 'fileCheck', buttons: ['Check Now', 'Status List'] },
    { name: 'Agristak Verification', icon: 'shield', buttons: ['Verify Now', 'Verification List'] }
  ],
  'Ayushman Services': [
    { name: 'Ayushman Help Request', icon: 'heart', buttons: ['New Apply', 'Pending List', 'Success List'] },
    { name: 'Aayushman Verification', icon: 'heart', buttons: ['Find Now', 'Aayushman List'] },
    { name: 'Family ID Verification', icon: 'userCircle', buttons: ['Find Now', 'Family ID List'] },
    { name: 'Agristak Status', icon: 'fileCheck', buttons: ['Apply Now', 'Pdf List'] },
    { name: 'Agristak Verification', icon: 'shield', buttons: ['Apply Now', 'List'] },
    { name: 'Add Member', icon: 'userPlus', buttons: ['Apply Now', 'Pending List', 'Success List'] },
    { name: 'Approve Card', icon: 'fileCheck', buttons: ['Apply Now', 'Pending List', 'Success List'] },
    { name: 'Disable Card', icon: 'lock', buttons: ['Apply Now', 'Pending List', 'Success List'] },
    { name: 'HHID Apply', icon: 'idCard', buttons: ['Apply Now', 'Pending List', 'Success List'] },
    { name: 'Without List Data', icon: 'fileText', buttons: ['Apply Now', 'Pending List', 'Success List'] },
    { name: 'Aayushman Card Download', icon: 'download', buttons: ['Download Now'], href: 'https://beneficiary.nha.gov.in/' }
  ],
  'RTPS Services': { comingSoon: true },
  'Birth Certificate Apply': [
    { name: 'Birth Certificate Application', icon: 'fileText', color: '#0f766e', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] }
  ],
  'Driving License Apply': [
    { name: 'Driving Licence Application', icon: 'idCard', color: '#1d4ed8', buttons: ['New Apply', 'Pending List', 'Success List', 'Reject List'] }
  ],
  'Biometric Device': [
    { name: 'Secugen Device', icon: 'fingerprint', color: '#1e293b', buttons: ['Purchase Now'] },
    { name: 'Biometric PB-500 Device', icon: 'fingerprint', color: '#334155', buttons: ['Purchase Now'] },
    { name: 'Mantra L1 Device', icon: 'fingerprint', color: '#1d4ed8', buttons: ['Purchase Now'] },
    { name: 'Morpho L1 Device', icon: 'fingerprint', color: '#b91c1c', buttons: ['Purchase Now'] },
    { name: 'Startec L1 Device', icon: 'fingerprint', color: '#475569', buttons: ['Purchase Now'] }
  ]
};
