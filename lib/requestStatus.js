// How a saved status is shown. 'success' is what the admin marks as Complete.
export const statusLabel = { pending: 'Pending', success: 'Complete', rejected: 'Rejected' };

// The status changes the admin can make. A rejected request has been refunded, so it stays rejected.
export const statusMoves = { pending: ['success', 'rejected'], success: ['pending'], rejected: [] };
export const moveButton = { success: ['green', 'Complete'], rejected: ['red', 'Reject'], pending: ['blue', 'Mark Pending'] };
