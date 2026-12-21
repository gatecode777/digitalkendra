// The least a user can ask to withdraw. The admin's own entries have no minimum.
export const minWithdrawal = 2000;

export const withdrawalFields = [
  { key: 'amount', label: 'Amount', required: true, type: 'number', min: 1 },
  { key: 'method', label: 'Withdraw Method', required: true, options: ['UPI', 'Bank Transfer'] },
  { key: 'upiOrAccountDetails', label: 'UPI ID / Bank Details', required: true }
];
