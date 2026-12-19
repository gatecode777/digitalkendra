import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { site, plans, activationFee } from '../config/site';
import { findService, minPayment } from '../lib/requestServices';
import { listHref } from '../lib/serviceActions';

export default function Payment() {
  const { query, isReady } = useRouter();
  const plan = plans.find((p) => p.id === query.plan);
  const [left, setLeft] = useState(300);

  useEffect(() => {
    const timer = setInterval(() => setLeft((s) => Math.max(s - 1, 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isReady) return null;

  // Software Recharge, Add Fund and Service Activation send an amount instead of a registration plan.
  const wallet = query.for === 'wallet';
  const activation = query.for === 'activation';
  const service = query.for === 'service' && findService(String(query.service))?.pay ? String(query.service) : '';
  const sent = activation ? activationFee : Number(query.amount) || 0;
  const recharge = sent >= (wallet ? 600 : service ? minPayment : 1) ? sent : 0;
  const back = service ? listHref(service) : activation ? '/admin/activate' : wallet ? '/admin/add-fund' : recharge ? '/admin/software-recharge' : '/login';

  if (wallet && !recharge) {
    return (
      <div className="pay-page">
        <div className="pay-card pay-body">
          <p>The minimum amount to add is ₹600.</p>
          <Link href="/admin/add-fund" className="btn block">Enter amount</Link>
        </div>
      </div>
    );
  }

  if (!plan && !recharge) {
    return (
      <div className="pay-page">
        <div className="pay-card pay-body">
          <p>Please select a plan first.</p>
          <Link href="/login" className="btn block">Go to registration</Link>
        </div>
      </div>
    );
  }

  const amount = `₹${(recharge || plan.price).toFixed(2)}`;

  return (
    <div className="pay-page">
      <div className="pay-card">
        <div className="pay-head">
          <img src="/logo.svg" alt="" width="48" height="48" />
          <div><small>Paying to</small><strong>{site.name}</strong><small>{service || (activation ? 'Service Activation' : wallet ? 'Wallet top-up' : recharge ? 'Software Recharge' : `${plan.label} plan`)}</small></div>
          <Link href={back} className="pay-close" aria-label="Close">✕</Link>
        </div>

        <div className="pay-amount">
          <small>AMOUNT TO PAY</small>
          <b>{amount}</b>
          <span className="timer">
            {left ? `● Session expires in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Session expired'}
          </span>
        </div>

        <div className="pay-body">
          {left ? (
            <>
              <img className="qr" src={site.qrImage} alt="Payment QR code" />
              <p className="hint">📱 Open any UPI app, scan the QR code and pay {amount}.</p>
            </>
          ) : (
            <button type="button" className="btn block" onClick={() => setLeft(300)}>Start again</button>
          )}
        </div>
      </div>
    </div>
  );
}
