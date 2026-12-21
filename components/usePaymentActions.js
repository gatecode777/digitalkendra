import { useState } from 'react';
import { useAccount } from './AdminLayout';
import RowActions from './RowActions';
import EditModal from './EditModal';
import { sendRow } from '../lib/sendRow';
import { madeByMe } from '../lib/owner';

// Edit and Delete for payment requests (Add Fund, Software Recharge). They work for whoever made
// the request, until it is approved. Returns the buttons for a row and the edit popup.
export function usePaymentActions(reload, note) {
  const account = useAccount();
  const [editing, setEditing] = useState(null);

  async function save(values) {
    const failed = await sendRow(`/api/recharges/${editing._id}`, 'PATCH', values);
    if (failed) return failed;
    setEditing(null);
    reload();
    return '';
  }

  async function remove(row) {
    if (!window.confirm(`Delete the ₹${row.amount} request? If you have already paid, the admin will no longer see your payment. This cannot be undone.`)) return;
    const failed = await sendRow(`/api/recharges/${row._id}`, 'DELETE');
    if (failed) note(failed);
    reload();
  }

  const actions = (row) => (
    <RowActions onEdit={() => setEditing(row)} onDelete={() => remove(row)} disabled={row.status === 'success' || !madeByMe(account, row)} />
  );
  const popup = editing && (
    <EditModal
      title="Edit Request"
      fields={[
        { key: 'amount', label: 'Amount (₹)', required: true, type: 'number', step: 1, min: editing.purpose === 'wallet' ? 600 : 1 },
        ...(editing.utr ? [{ key: 'utr', label: 'UTR Number', required: true, pattern: '[A-Za-z0-9]{12,22}', title: '12 to 22 letters or digits' }] : [])
      ]}
      values={editing}
      onSave={save}
      onClose={() => setEditing(null)}
    />
  );
  return { actions, popup };
}
