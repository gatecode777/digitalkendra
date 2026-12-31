import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import User from '../../../models/User';
import Recharge from '../../../models/Recharge';
import { isEmail, isMobile } from '../../../lib/validation';
import Attachment from '../../../models/Attachment';
import CertificateApplication from '../../../models/CertificateApplication';
import Complaint from '../../../models/Complaint';
import PanApplication from '../../../models/PanApplication';
import ServiceRequest from '../../../models/ServiceRequest';
import WithdrawalRequest from '../../../models/WithdrawalRequest';
import { hashPassword } from '../../../lib/hash';
import { identityProblem } from '../../../lib/identity';
import { notify, notifyUser } from '../../../lib/notify';

export default async function handler(req, res) {
  if (!(await requireAccount(req, res, { admin: true }))) return;
  await connectDB();
  const { id } = req.query;

  if (req.method === 'GET') {
    const user = await User.findById(id).select('-passwordHash').lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });
    return res.status(200).json(user);
  }

  if (req.method === 'PATCH') {
    // Only these fields are ever admin-editable; anything else in the body is ignored,
    // so a stray or crafted request body can't overwrite passwordHash, uid or other internals.
    const allowed = ['fullName', 'email', 'phone', 'role', 'status', 'walletBalance', 'password'];
    const updates = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)));
    if (updates.phone !== undefined && !isMobile(updates.phone)) return res.status(400).json({ error: 'Mobile number must be 10 digits.' });
    if (updates.email !== undefined && !isEmail(updates.email)) return res.status(400).json({ error: 'Enter a valid email with @.' });
    if (updates.password) {
      updates.passwordHash = hashPassword(updates.password);
      delete updates.password;
    }
    if (updates.walletBalance !== undefined) updates.walletBalance = Number(updates.walletBalance);
    try {
      const before = await User.findById(id).lean();
      if (!before) return res.status(404).json({ error: 'User not found.' });
      const changed = (k) => (updates[k] !== undefined && updates[k] !== before[k] ? updates[k] : undefined);
      const problem = await identityProblem({ email: changed('email'), phone: changed('phone') }, id);
      if (problem) return res.status(409).json({ error: problem });
      const user = await User.findByIdAndUpdate(id, updates, { new: true });
      if (!user) return res.status(404).json({ error: 'User not found.' });
      // Activating a new user means the admin has seen the money arrive.
      if (before.status === 'pending' && user.status === 'active') {
        await Recharge.updateOne({ user: user._id, purpose: 'registration' }, { status: 'success' });
      }

      // Only field names and safe values go into the message, never passwords.
      const changes = [];
      if (user.fullName !== before.fullName) changes.push(`name to ${user.fullName}`);
      if (user.email !== before.email) changes.push('email');
      if (user.phone !== before.phone) changes.push('phone');
      if (user.role !== before.role) changes.push(`role to ${user.role}`);
      if (user.status !== before.status) changes.push(`status to ${user.status}`);
      if (user.walletBalance !== before.walletBalance) changes.push(`wallet balance to ₹${user.walletBalance}`);
      if (updates.passwordHash) changes.push('password');
      if (changes.length) await notify(`User ${user.uid} updated: ${changes.join(', ')}.`);
      if (user.status !== before.status) await notifyUser(user._id, `Your account is now ${user.status}.`);
      const { passwordHash, ...safe } = user.toObject();
      return res.status(200).json(safe);
    } catch (e) {
      if (e.code === 11000) return res.status(409).json({ error: 'Another user already has that email or phone.' });
      return res.status(500).json({ error: e.message });
    }
  }

  if (req.method === 'DELETE') {
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    // Their records go too. Recharges and wallet transactions are kept as the money history.
    const requests = await ServiceRequest.find({ user: user._id }, '_id').lean();
    await Attachment.deleteMany({ request: { $in: requests.map((r) => r._id) } });
    for (const Model of [ServiceRequest, PanApplication, Complaint, CertificateApplication, WithdrawalRequest]) {
      await Model.deleteMany({ user: user._id });
    }
    await notify(`User deleted: ${user.fullName} (${user.uid}).`);
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
  return res.status(405).end();
}
