// Saves the recharge as pending before the QR screen opens. Returns an error message, or ''.
export async function startPayment(purpose, amount) {
  const res = await fetch('/api/recharges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ purpose, amount })
  }).catch(() => null);
  if (res?.ok) return '';
  const body = await res?.json().catch(() => null);
  return body?.error || 'Could not start the payment. Please try again.';
}
