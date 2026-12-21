export const withdrawalFields = [
  { key: 'amount', label: 'Amount', required: true, type: 'number', min: 1 },
  { key: 'method', label: 'Withdraw Method', required: true, options: ['UPI', 'Bank Transfer'] },
  { key: 'upiOrAccountDetails', label: 'UPI ID / Bank Details', required: true }
];
