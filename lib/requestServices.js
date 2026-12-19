import { serviceSubpages } from './serviceSubpages';
import { categories } from '../config/site';

// Card groups that open a request form. A request only records who wants help with what;
// it never creates a document and never stores Aadhaar, PAN, passwords or fingerprints.
const groups = {
  'Aadhaar via Finger': 'assist',
  'Aadhaar Without OTP': 'assist',
  'Aadhaar Without Finger': 'assist',
  'Aadhaar Without Document': 'assist',
  'Birth Certificate': 'assist',
  'Marksheet Print': 'assist',
  'Manual Print Services': 'assist',
  'Nsdl Account Opening': 'bank',
  'Biometric Device': 'device'
};

const devicePrices = Object.fromEntries(
  categories.find((c) => c.title === 'Biometric Device Purchase').items.map(([name, price]) => [name, price])
);

export const requestServices = Object.fromEntries(
  Object.entries(groups).flatMap(([group, kind]) =>
    serviceSubpages[group].map((card) => [card.name, {
      group,
      kind,
      price: kind === 'device' ? devicePrices[card.name] || 0 : kind === 'bank' ? 50 : 0
    }])
  )
);

// Added on its own: the other Ayushman cards have no form.
requestServices['Ayushman Help Request'] = {
  group: 'Ayushman Services',
  kind: 'assist',
  price: 0,
  official: 'https://beneficiary.nha.gov.in/'
};

// Paid applications: the customer enters the amount and pays by QR after submitting.
export const minPayment = 299;
for (const [name, group] of [['Birth Certificate Application', 'Birth Certificate Apply'], ['Driving Licence Application', 'Driving License Apply']]) {
  requestServices[name] = { group, kind: 'assist', price: 0, pay: true };
}

export const findService = (name) => (Object.hasOwn(requestServices, name) ? requestServices[name] : null);

export const requestStatuses = ['pending', 'success', 'rejected'];
