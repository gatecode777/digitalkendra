// Only whoever made an entry may edit or delete it. A user's list holds only their own entries;
// the admin's own entries are the ones with no user on them (or their own user id).
export const madeByMe = (account, row) => !account.admin || !row.user || String(row.user._id || row.user) === String(account.id);

// Once the admin has approved an entry (or its payment), the user can no longer edit or delete it.
export const approvedMessage = 'This entry is approved, so it cannot be edited or deleted.';
