import Notification from '../models/Notification';

// A failed notification must never fail the change that was already saved.
export async function notify(message) {
  try {
    await Notification.create({ message });
  } catch (e) {
    console.error('Could not save notification:', e.message);
  }
}
