// Change your business details here. Everything on the website reads from this file.
export const site = {
  name: 'SuperDigitalKendra',
  tagline: 'Choose from our wide range of professional services',
  logo: '/logo.svg',
  phone: '91-9518053357',
  whatsapp: '919518053357', // with country code
  qrImage: '/qr.png',
  url: 'https://faizanucl.xyz/',
  whatsappGroup: 'https://wa.me/919518053357'
};

export const plans = [
  { id: 'operator', label: 'Operator', price: 199 },
  { id: 'distributor', label: 'Distributor', price: 299 },
  { id: 'master', label: 'Master Distributor', price: 349 }
];

// Default categories matching faizanucl.xyz exact order, spelling, icons, descriptions, and services.
// Used as seed until the admin saves custom prices in the database.
export const categories = [
  {
    title: 'PAN Card Apply via eKYC',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['New PAN Application', 110, 'instant Activate'],
      ['Reprint PAN', 110, '7 days'],
      ['Download e-PAN', 20, 'instant Download']
    ]
  },
  {
    title: 'Aadhar Update',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Mobile Number Update', 100, 'Same Day'],
      ['Child Enrollment', 50, '24 Hours'],
      ['Name Update', 100, '24 Hours'],
      ['Dob Update', 100, '2 days'],
      ['Address Update', 100, '24 Hours']
    ]
  },
  {
    title: 'Aadhaar Update via OTP',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Update Dob', 100, '2 days'],
      ['Update Address', 100, '24 Hours'],
      ['Update Gender', 100, '2 days'],
      ['Update Name', 100, '24 Hours']
    ]
  },
  {
    title: 'Menual Marksheet Services',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Rajasthan Marksheet', 50, 'instant Activate'],
      ['West bangal Marksheet', 50, 'instant Activate'],
      ['Odisha marksheet', 50, 'instant Activate'],
      ['CBSE Marksheet', 50, 'instant Activate']
    ]
  },
  {
    title: 'Menual Print Services',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Tec Certificate', 50, 'instant Activate'],
      ['Gujrat Tribe Certificate', 50, 'instant Activate'],
      ['Passport print', 50, 'instant Activate'],
      ['Computer Certificate', 50, 'instant Activate'],
      ['NSEIT Certificate', 50, 'instant Activate'],
      ['NIOS certificate', 50, 'instant Activate']
    ]
  },
  {
    title: 'Birth Certificate',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['New Birth Certificate Apply', 15, 'instant Activate'],
      ['Birth Hospital add', 0, 'instant Activate'],
      ['New Death Certificate Apply', 15, 'instant Activate'],
      ['death Hospital add', 0, 'instant Activate'],
      ['Original', 150, '30 Mints']
    ]
  },
  {
    title: 'Print Portal',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Instant Aadhar to Pan Find', 20, 'instant Activate'],
      ['Instant Pan Verification', 20, 'instant Activate'],
      ['Rc Pdf Download', 50, 'instant Activate'],
      ['DL Pdf Download', 30, 'instant Activate'],
      ['E-sharm Pdf Download', 30, 'instant Activate'],
      ['Voter Card Mobile Link', 20, 'instant Activate'],
      ['Voter Card Original Pdf', 20, 'instant Activate'],
      ['Aadhar To Ration Card', 40, 'instant Activate'],
      ['Chalan Verification', 30, 'instant Activate'],
      ['Aadhar Advance Services', 50, 'instant Activate']
    ]
  },
  {
    title: 'Aayushman Services',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Aayushman Card Download', 30, 'instant Activate'],
      ['Femily ID Verification', 15, 'instant Activate'],
      ['Agristak status', 30, 'instant Activate'],
      ['Agristak Verification', 30, 'instant Activate'],
      ['Add Member', 3000, '5 minutes'],
      ['Approval Card', 1500, '5 minutes'],
      ['Disable Card', 1500, '5 minutes'],
      ['Without List Data Apply', 1000, '5 minutes'],
      ['HHID Apply', 5500, '5 minutes']
    ]
  },
  {
    title: 'Biometric Device Purchase',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Secugen Device', 3000, '3 days'],
      ['Biometric PB-500 Device', 3550, '3 days'],
      ['Mantra L1 Device', 2140, '3 days'],
      ['Morpho L1 Device', 3400, '3 days'],
      ['Startec L1 Device', 2800, '3 days']
    ]
  },
  {
    title: 'Super fast Ucl Id Charge',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Retilar Id (All Work)', 199, 'instant Active'],
      ['Distributer Id (Create Retilar Unlimited Free Of Cost + All Work)', 299, 'instant active'],
      ['Master Distributer (Create Unlimited Retilar And Distributer Free Of Cost)', 399, 'instant Active']
    ]
  },
  {
    title: 'Indian Post Payment Bank',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Account Open', 50, 'Instant']
    ]
  },
  {
    title: 'NSDL',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Account Open', 50, 'Instant']
    ]
  },
  {
    title: 'Fino Payment Bank',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Account Open', 50, 'Instant']
    ]
  },
  {
    title: 'Kotak Mahindra Bank',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Account Open', 50, 'Instant']
    ]
  },
  {
    title: 'Airtel Payment Bank',
    icon: 'star',
    description: 'Quality services for your needs',
    items: [
      ['Account Open', 50, 'Instant']
    ]
  },
  {
    title: 'Without Customer Aadhar Update',
    icon: 'laptop',
    description: 'Technical solutions for your digital needs',
    items: [
      ['Mobile Number', 200, 'Same Day'],
      ['Name', 350, '48 Hours'],
      ['Address', 350, '24 Hours'],
      ['DOB', 450, '48 Hours'],
      ['Gender', 850, '5 Days']
    ]
  },
  {
    title: 'Indus Bank Without Finger',
    icon: 'laptop',
    description: 'Technical solutions for your digital needs',
    items: [
      ['Bank Account', 100, 'Instant Activation']
    ]
  }
];

// One-time charge shown before the activation services.
export const activationFee = 299;
