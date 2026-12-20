import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUserById } from '@bot/services/users';
import { createHmac, timingSafeEqual } from 'node:crypto';

// ----------------------------------------------------------------------
// Sesi = cookie bertanda tangan HMAC "userId.expiry.signature".
// ponytail: tanpa tabel sesi dan tanpa tombol keluar (login hanya lewat link dari bot).
// Memutus sesi: users.is_active=false. Butuh per perangkat? Tambah session_version di users.

export const SESSION_COOKIE = 'tr_session';
const MAX_AGE = 30 * 24 * 3600; // 30 hari

function sign(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error('SESSION_SECRET wajib diisi (min 32 karakter)');
  return createHmac('sha256', secret).update(value).digest('base64url');
}

export function createSessionCookie(userId: number) {
  const value = `${userId}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  return {
    name: SESSION_COOKIE,
    value: `${value}.${sign(value)}`,
    options: {
      httpOnly: true,
      sameSite: 'lax' as const,
      // Produksi wajib HTTPS, kalau tidak cookie tidak akan tersimpan.
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: MAX_AGE,
    },
  };
}

export function readSessionUserId(raw: string | undefined): number | null {
  const [uid, exp, sig] = raw?.split('.') ?? [];
  if (!uid || !exp || !sig) return null;
  const expected = Buffer.from(sign(`${uid}.${exp}`));
  const got = Buffer.from(sig);
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) return null;
  if (Number(exp) * 1000 < Date.now()) return null;
  return Number(uid);
}

/** User yang sedang login; arahkan ke /login bila tidak ada sesi sah. */
export const requireUser = cache(async () => {
  const id = readSessionUserId((await cookies()).get(SESSION_COOKIE)?.value);
  const user = id ? await getUserById(id) : undefined;
  if (!user) redirect('/login');
  return user;
});
