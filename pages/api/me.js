import { getAccount } from '../../lib/auth';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const account = await getAccount(req);
  return account ? res.status(200).json(account) : res.status(401).json({ error: 'Not logged in.' });
}
