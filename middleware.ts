import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // ── Admin Route Protection ───────────────────────────────────────────────
  const isAdminPage = pathname.startsWith('/admin')
  const isAdminApi = pathname.startsWith('/api/admin')
  const isAdminLoginPage = pathname === '/admin-login'
  const isAdminLoginApi = pathname === '/api/admin/login'

  if ((isAdminPage || isAdminApi) && !isAdminLoginPage && !isAdminLoginApi) {
    const adminToken = request.cookies.get('admin_token')?.value
    if (adminToken !== process.env.ADMIN_SECRET_KEY) {
      return NextResponse.redirect(new URL('/admin-login', request.url))
    }
  }

  // ── Cache Control for dynamic routes ────────────────────────────────────
  const response = NextResponse.next()
  if (
    pathname.startsWith('/api/scanner') ||
    pathname.startsWith('/wallet') ||
    pathname.includes('/deposit')
  ) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
  }

  return response
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/admin-login',
    '/api/admin/:path*',
    '/api/scanner',
    '/wallet/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
