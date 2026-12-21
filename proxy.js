import { NextResponse } from 'next/server';

// Both panels use the same pages under pages/admin. A user sees them as /user/..., the admin as /admin/...
// This only decides which address is shown. Access is still checked by every API and by the layout.
function panelOf(request) {
  try {
    const data = request.cookies.get('sdk_session').value.split('.')[0];
    const session = JSON.parse(atob(data.replaceAll('-', '+').replaceAll('_', '/')));
    if (Date.now() > session.exp) return null;
    return session.admin || session.id === 'env-admin' ? 'admin' : 'user';
  } catch {
    return null; // signed out
  }
}

export function proxy(request) {
  const url = request.nextUrl.clone();
  const panel = panelOf(request);
  const userAddress = url.pathname === '/user' || url.pathname.startsWith('/user/');
  const move = (prefix) => { url.pathname = url.pathname.replace(/^\/(admin|user)/, prefix); return url; };

  let response;
  if (userAddress) response = panel === 'admin' ? NextResponse.redirect(move('/admin')) : NextResponse.rewrite(move('/admin'));
  else response = panel === 'user' ? NextResponse.redirect(move('/user')) : NextResponse.next();
  // The answer depends on who is signed in, so the browser must ask again each time.
  response.headers.set('x-middleware-cache', 'no-cache');
  return response;
}

export const config = { matcher: ['/admin/:path*', '/user/:path*'] };
