import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout, { useAccount } from '../../components/AdminLayout';
import Icon from '../../components/Icon';
import { startPayment } from '../../lib/startPayment';

function Who() {
  const account = useAccount();
  return (
    <div className="a-recharge-who">
      <div><b>Username:</b> {account.name}</div>
      <div><b>Phone Number:</b> {account.phone || '-'}</div>
    </div>
  );
}

export default function SoftwareRechargePage() {
  const router = useRouter();
  const [amount, setAmount] = useState('1499');
  const [open, setOpen] = useState(false); // the card first; Recharge Now shows the form

  async function addMoney(e) {
    e.preventDefault();
    const { error, order, key } = await startPayment('software', amount);
    if (error) { window.alert(error); return; }
    router.push({ pathname: '/payment', query: { amount, order, key } });
  }

  return (
    <AdminLayout active="/admin/software-recharge">
      <div className="a-page">
        {!open ? (
          <div className="a-panel">
            <div className="a-panel-head"><Icon name="download" size={18} /> Software Recharge</div>
            <div className="a-poster-grid">
              <div className="a-poster-card">
                <h4>Software Recharge</h4>
                <div className="a-poster-banner" style={{ background: '#fff7ed' }}>
                  <img src="/software%20recharge.png" alt="Software Recharge" className="a-poster-img" />
                </div>
                <button type="button" className="btn xs navy" onClick={() => setOpen(true)}>Recharge Now</button>
              </div>
            </div>
          </div>
        ) : (
        <form className="a-recharge" onSubmit={addMoney}>
          <button type="button" className="a-recharge-back" style={{ background: 'none', border: 0, cursor: 'pointer', font: 'inherit' }} onClick={() => setOpen(false)}>← Back</button>
          <h2>Ucl Software Recharge</h2>
          <p className="a-recharge-lead">Scan the QR code on the next screen to pay. Please do not close it until your payment is complete.</p>
          <Who />
          <input type="number" min="1" step="1" required placeholder="Enter amount" aria-label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <button type="submit">Add Money</button>
          <p>Thank you for your prompt action!</p>
          <p>For assistance, please contact support.</p>
        </form>
        )}
      </div>
    </AdminLayout>
  );
}
