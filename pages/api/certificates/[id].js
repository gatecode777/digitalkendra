import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import CertificateApplication from '../../../models/CertificateApplication';
import { notify } from '../../../lib/notify';

export default async function handler(req, res) {
  if (!(await requireAccount(req, res, { admin: true }))) return;
  await connectDB();
  const { id } = req.query;

  if (req.method === 'GET') {
    const cert = await CertificateApplication.findById(id).lean();
    if (!cert) return res.status(404).json({ error: 'Application not found.' });
    return res.status(200).json(cert);
  }

  if (req.method === 'PATCH') {
    const { fullName, designation, employeeId, registrationCode, department, issueDate, expiryDate } = req.body;
    const cert = await CertificateApplication.findByIdAndUpdate(
      id,
      {
        fullName, designation, employeeId, registrationCode, department,
        issueDate: issueDate || undefined,
        expiryDate: expiryDate || undefined
      },
      { new: true }
    );
    if (!cert) return res.status(404).json({ error: 'Application not found.' });
    await notify(`Certificate application updated for ${cert.fullName}.`);
    return res.status(200).json(cert);
  }

  if (req.method === 'DELETE') {
    const cert = await CertificateApplication.findByIdAndDelete(id);
    if (!cert) return res.status(404).json({ error: 'Application not found.' });
    await notify(`Certificate application deleted for ${cert.fullName}.`);
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
  return res.status(405).end();
}
