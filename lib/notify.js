import mongoose from 'mongoose';
import Notification from '../models/Notification';

// A failed notification must never fail the change that was already saved.
export async function notify(message) {
  try {
    await Notification.create({ message });
  } catch (e) {
    console.error('Could not save notification:', e.message);
  }
}

// The same for one customer. The built-in admin has no account, so there is nobody to tell.
export async function notifyUser(user, message) {
  try {
    if (!user || !mongoose.isValidObjectId(user)) return;
    await Notification.create({ message, user });
  } catch (e) {
    console.error('Could not save notification:', e.message);
  }
}
