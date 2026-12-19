import { findService } from './requestServices';

const listStatus = { 'Pending List': 'pending', 'Success List': 'success', 'Reject List': 'rejected' };

export function listHref(service, status) {
  return { pathname: '/admin/requests/list', query: status ? { service, status } : { service } };
}

// Returns { href } for a page in this app, or { note } for a card that has none yet.
export function actionFor(card, button) {
  if (findService(card.name)) {
    if (button in listStatus) return { href: listHref(card.name, listStatus[button]) };
    return { href: { pathname: '/admin/requests/new', query: { service: card.name } } };
  }
  if (card.href) return { href: card.href };
  return { note: `${card.name} is not available yet.` };
}
