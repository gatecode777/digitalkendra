import { connectDB } from './mongodb';
import { findService } from './requestServices';
import Setting from '../models/Setting';

// The heading each bank account has in the price list.
const bankHeadings = {
  'Airtel Payments Bank': 'Airtel Payment Bank',
  'Fino Payments Bank': 'Fino Payment Bank',
  'India Post Payments Bank': 'Indian Post Payment Bank',
  'NSDL Payments Bank': 'NSDL',
  'Kotak Mahindra Bank': 'Kotak Mahindra Bank'
};

// Device and bank charges come from the saved price list. A deleted row means no charge.
export async function chargeFor(service) {
  const info = findService(service);
  if (!['bank', 'device'].includes(info?.kind)) return info?.price || 0;
  await connectDB();
  const rows = (await Setting.findOne({ section: 'servicePrices' }).lean())?.values?.rows;
  if (!rows) return info.price;
  const row = rows.find((r) => (info.kind === 'device'
    ? r.name === service
    : r.category === bankHeadings[service] && r.name === 'Account Open'));
  return row?.price || 0;
}
