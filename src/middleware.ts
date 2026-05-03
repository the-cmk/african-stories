import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /admin/dashboard (and any sub-paths)
  if (pathname.startsWith('/admin/dashboard')) {
    const token = request.cookies.get('admin_auth')?.value;
    const expected = process.env.ADMIN_TOKEN || 'african-stories-admin';

    if (!token || token !== expected) {
      const loginUrl = new URL('/admin', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard/:path*'],
};
