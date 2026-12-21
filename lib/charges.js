import { connectDB } from './mongodb';
import { findService } from './requestServices';
import { settingsSections } from './settingsSections';
import Setting from '../models/Setting';

// What a service costs when no price has been set for it.
export const defaultCharge = 199;

// The heading each bank account has in the price list.
const bankHeadings = {
  'Airtel Payments Bank': 'Airtel Payment Bank',
  'Fino Payments Bank': 'Fino Payment Bank',
  'India Post Payments Bank': 'Indian Post Payment Bank',
  'NSDL Payments Bank': 'NSDL',
  'Kotak Mahindra Bank': 'Kotak Mahindra Bank'
};

// Services that already have a price under Website Setting > Services Price Setup.
const priceKeys = {
  'Mobile & Email Update': 'mobileUpdate',
  'Child Enrollment (0-5 Yrs)': 'childEnrollment',
  'New Enrollment (5-18 Yrs)': 'new18Enrollment',
  'Aadhar Address Update': 'addressUpdate',
  'Aadhar DOB Update': 'dobUpdate',
  'Aadhar Biometric Update': 'biometricUpdate',
  'Aadhar LimitCross': 'limitcrossUpdate',
  'Aadhar Name Update': 'nameUpdate',
  'Aadhar Gender Update': 'genderUpdate',
  'New Birth Certificate': 'birthCertificate',
  'Rajasthan Marksheet': 'rajasthan10thMarksheet',
  'West Bengal Marksheet': 'westBengalMarksheet',
  'Odisha Marksheet': 'odishaBoardMarksheet',
  'CBSE Marksheet': 'cbseMarksheet',
  'TEC Certificate': 'tecCertificate',
  'Gujarat Tribe Certificate': 'gujaratTribeCertificate',
  'Computer Certificate': 'computerCertificate',
  'NIOS Certificate': 'niosCertificate',
  'Passport Service': 'passportFee',
  'NSEIT Tribe Certificate': 'nseitCertificate'
};

const savedValues = async (section) => {
  await connectDB();
  return (await Setting.findOne({ section }).lean())?.values;
};

async function setupPrice(key) {
  const saved = (await savedValues('prices'))?.[key];
  return Number(saved ?? settingsSections.prices.fields.find((f) => f.key === key).value);
}

export async function panCharge() {
  return (await setupPrice('newPanApplication')) || defaultCharge;
}

// The price of one request. Paid applications return 0: the customer types the amount.
export async function chargeFor(service) {
  const info = findService(service);
  if (!info || info.pay) return 0;
  if (priceKeys[service]) return (await setupPrice(priceKeys[service])) || defaultCharge;
  if (!['bank', 'device'].includes(info.kind)) return defaultCharge;
  const rows = (await savedValues('servicePrices'))?.rows;
  if (!rows) return info.price || defaultCharge;
  const row = rows.find((r) => (info.kind === 'device'
    ? r.name === service
    : r.category === bankHeadings[service] && r.name === 'Account Open'));
  return row?.price || defaultCharge;
}
