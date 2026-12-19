import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import AdminLayout, { useAccount } from '../../components/AdminLayout';
import { site } from '../../config/site';
import { startPayment } from '../../lib/startPayment';

const MIN_FUND = 600;

function Who() {
  const account = useAccount();
  return (
    <div className="a-form-grid">
      <div className="a-field">
        <label htmlFor="username">Username</label>
        <input id="username" readOnly value={account.name} />
      </div>
      <div className="a-field">
        <label htmlFor="phone">Phone Number</label>
        <input id="phone" readOnly value={account.phone || site.phone} />
      </div>
    </div>
  );
}

export default function AddFund() {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const failed = await startPayment('wallet', amount);
    if (failed) { setError(failed); return; }
    router.push({ pathname: '/payment', query: { amount, for: 'wallet' } });
  }

  return (
    <AdminLayout active="/admin">
      <div className="a-page">
        <div className="a-pan narrow">
          <Link href="/admin" className="a-pan-back">← Back</Link>
          <form className="a-pan-card" onSubmit={submit}>
            <h2 className="a-pan-title">Add Money to Your Wallet</h2>
            <p>Enter the amount, then scan the QR code on the next screen to pay. Minimum ₹{MIN_FUND}.</p>
            <Who />
            <div className="a-field">
              <label htmlFor="amount">Amount (₹) <span className="a-req">*</span></label>
              <input id="amount" type="number" required min={MIN_FUND} step="1" placeholder={`Enter ${MIN_FUND} or more`} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            {error && <p className="a-pan-error" role="alert">{error}</p>}
            <button type="submit" className="btn block">Add Money</button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
