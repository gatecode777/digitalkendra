import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import AdminLayout, { useAccount } from '../../components/AdminLayout';
import { site } from '../../config/site';
import { startPayment } from '../../lib/startPayment';

function Who() {
  const account = useAccount();
  return (
    <div className="a-recharge-who">
      <div><b>Username:</b> {account.name}</div>
      <div><b>Phone Number:</b> {account.phone || site.phone}</div>
    </div>
  );
}

export default function SoftwareRechargePage() {
  const router = useRouter();
  const [amount, setAmount] = useState('1499');

  async function addMoney(e) {
    e.preventDefault();
    const failed = await startPayment('software', amount);
    if (failed) { window.alert(failed); return; }
    router.push({ pathname: '/payment', query: { amount } });
  }

  return (
    <AdminLayout active="/admin/download-driver">
      <div className="a-page">
        <form className="a-recharge" onSubmit={addMoney}>
          <Link href="/admin/download-driver" className="a-recharge-back">← Back</Link>
          <h2>Ucl Software Recharge</h2>
          <p className="a-recharge-lead">Scan the QR code on the next screen to pay. Please do not close it until your payment is complete.</p>
          <Who />
          <input type="number" min="1" step="1" required placeholder="Enter amount" aria-label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <button type="submit">Add Money</button>
          <p>Thank you for your prompt action!</p>
          <p>For assistance, please contact support.</p>
        </form>
      </div>
    </AdminLayout>
  );
}
