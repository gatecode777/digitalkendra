// Change your business details here. Everything on the website reads from this file.
export const site = {
  name: 'SuperDigitalKendra',
  tagline: 'Printing, form filling and online application help in one place',
  phone: '9785362360',
  whatsapp: '919785362360',  // with country code
  email: 'su9664470644@gmail.com',
  qrImage: '/qr.png',
  url: 'http://localhost:3000',  // change to your domain when the site is live
  whatsappGroup: 'https://wa.me/919785362360'  // paste your WhatsApp group invite link here
};

export const plans = [
  { id: 'operator', label: 'Operator', price: 199 },
  { id: 'distributor', label: 'Distributor', price: 299 },
  { id: 'master', label: 'Master Distributor', price: 349 }
];

// Sample services and prices. Edit to match what you really offer.
export const categories = [
  { title: 'PAN Card Apply via eKYC', icon: '🪪', items: [['New PAN Application', 110, 'instant Activate'], ['Reprint PAN', 110, '7 days'], ['Download e-PAN', 20, 'instant Download']] },
  { title: 'Aadhar Update', icon: '🧾', items: [['Appointment booking (customer present)', 50, 'Same day'], ['e-Aadhaar print with customer OTP', 30, 'Instant']] },
  { title: 'Birth Certificate', icon: '👶', items: [['New Birth Certificate Apply', 15, 'As per department'], ['New Death Certificate Apply', 15, 'As per department']] },
  { title: 'Print Portal', icon: '🖨️', items: [['Black and white print (per page)', 3, 'Instant'], ['Colour print (per page)', 10, 'Instant'], ['Scan to PDF', 10, 'Instant']] },
  { title: 'Aayushman Services', icon: '🏥', items: [['Aayushman Card Download', 30, 'instant Activate']] },
  { title: 'Biometric Device Purchase', icon: '🖐️', items: [['Secugen Device', 3000, '3 days'], ['Biometric PB-500 Device', 3550, '3 days'], ['Mantra L1 Device', 2140, '3 days'], ['Morpho L1 Device', 3400, '3 days'], ['Startec L1 Device', 2800, '3 days']] },
  { title: 'Indian Post Payment Bank', icon: '🏦', items: [['Account Open', 50, 'Instant']] },
  { title: 'NSDL', icon: '🏦', items: [['Account Open', 50, 'Instant']] },
  { title: 'Fino Payment Bank', icon: '🏦', items: [['Account Open', 50, 'Instant']] },
  { title: 'Kotak Mahindra Bank', icon: '🏦', items: [['Account Open', 50, 'Instant']] },
  { title: 'Airtel Payment Bank', icon: '🏦', items: [['Account Open', 50, 'Instant']] },
  { title: 'Photo Services', icon: '📷', items: [['Passport size photos (8)', 60, '10 minutes'], ['Lamination', 30, 'Instant']] },
  { title: 'Online Form Filling', icon: '📝', items: [['Job application form', 80, 'Same day'], ['Scholarship form', 80, 'Same day'], ['College admission form', 100, 'Same day']] },
  { title: 'Certificate Applications', icon: '📄', items: [['Income certificate application help', 100, 'As per department'], ['Caste certificate application help', 100, 'As per department'], ['Domicile certificate application help', 100, 'As per department']] },
  { title: 'Bill Payments & Recharge', icon: '💡', items: [['Electricity bill', 10, 'Instant'], ['Water bill', 10, 'Instant'], ['Mobile or DTH recharge', 5, 'Instant']] },
  { title: 'Travel Booking', icon: '🚆', items: [['Train ticket booking help', 40, 'Instant'], ['Bus ticket booking help', 30, 'Instant']] }
];

// One-time charge shown before the activation services.
export const activationFee = 299;
