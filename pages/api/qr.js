// The payment QR is kept out of GitHub. On a host without public/qr.png it comes from QR_IMAGE_BASE64.
export default function handler(req, res) {
  const data = process.env.QR_IMAGE_BASE64;
  if (!data) return res.status(404).end();

  res.setHeader('Content-Type', 'image/png');
  return res.status(200).send(Buffer.from(data, 'base64'));
}
