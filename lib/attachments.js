export const maxFileBytes = 2 * 1024 * 1024;

// Files are not kept for the Aadhaar forms: those documents stay with the customer.
export const keepsFiles = (group) => !/^aadhaa?r/i.test(group);

export const tooBig = (file) => (file.size > maxFileBytes ? `"${file.name}" is over 2 MB. Please choose a smaller file.` : '');

export const readBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

// Sends [key, File] pairs one at a time. Returns an error message, or ''.
export async function uploadFiles(requestId, files) {
  for (const [key, file] of files) {
    const res = await readBase64(file).then((data) => fetch(`/api/requests/${requestId}/files`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, name: file.name, data })
    })).catch(() => null);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      return body?.error || `Could not upload "${file.name}".`;
    }
  }
  return '';
}
