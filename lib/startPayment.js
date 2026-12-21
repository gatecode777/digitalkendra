// Saves the payment as pending before the QR screen opens.
// Returns { order, key } for the QR screen, or { error }.
export async function startPayment(purpose, amount) {
  const res = await fetch('/api/recharges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ purpose, amount })
  }).catch(() => null);
  const body = await res?.json().catch(() => null);
  if (res?.ok) return { order: body.order, key: body.key };
  return { error: body?.error || 'Could not start the payment. Please try again.' };
}
