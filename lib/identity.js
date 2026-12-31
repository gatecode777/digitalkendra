import User from '../models/User';

// Why these new login names cannot be used, or null. Pass only values that are new or changing,
// so accounts that already share a phone number can still be edited.
export async function identityProblem({ uid, email, phone }, ownId) {
  const admin = String(process.env.ADMIN_USERNAME || '').toLowerCase();
  if (admin && [uid, email, phone].some((v) => String(v || '').trim().toLowerCase() === admin)) return 'That User ID, email or phone is not allowed.';
  if (phone && (await User.exists({ phone, ...(ownId ? { _id: { $ne: ownId } } : {}) }))) return 'Another user already has that phone number.';
  return null;
}
