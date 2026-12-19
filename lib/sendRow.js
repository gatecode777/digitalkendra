// Sends an edit or delete. Returns an error message, or ''.
export async function sendRow(url, method, body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  }).catch(() => null);
  if (res?.ok) return '';
  const data = await res?.json().catch(() => null);
  return data?.error || 'Could not save the change.';
}
