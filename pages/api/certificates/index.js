import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import CertificateApplication from '../../../models/CertificateApplication';
import { notify } from '../../../lib/notify';

export default async function handler(req, res) {
  if (!(await requireAccount(req, res, { admin: true }))) return;
  await connectDB();

  if (req.method === 'GET') {
    const certs = await CertificateApplication.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json(certs);
  }

  if (req.method === 'POST') {
    const { fullName, designation, employeeId, registrationCode, department, issueDate, expiryDate } = req.body;
    if (!fullName) return res.status(400).json({ error: 'Full name is required.' });
    const cert = await CertificateApplication.create({
      fullName, designation, employeeId, registrationCode, department,
      issueDate: issueDate || undefined,
      expiryDate: expiryDate || undefined
    });
    await notify(`Certificate application added for ${cert.fullName}.`);
    return res.status(201).json(cert);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end();
}
