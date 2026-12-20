import type { NextRequest } from 'next/server';

import { NextResponse } from 'next/server';
import { consumeLoginToken } from '@bot/services/users';

import { createSessionCookie } from 'src/lib/session';

// ----------------------------------------------------------------------
// Link dari perintah /dashboard di bot: /auth/telegram?token=...
// Redirect relatif agar tetap benar di belakang reverse proxy.

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  const user = token ? await consumeLoginToken(token) : undefined;

  if (!user) {
    return new NextResponse(null, { status: 303, headers: { Location: '/login/?error=1' } });
  }

  const res = new NextResponse(null, { status: 303, headers: { Location: '/dashboard/' } });
  const c = createSessionCookie(user.id);
  res.cookies.set(c.name, c.value, c.options);
  return res;
}
