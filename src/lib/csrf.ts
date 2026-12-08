import { createHash, randomBytes, timingSafeEqual } from 'crypto';

export function generateCsrfToken(): string {
  return randomBytes(32).toString('hex');
}

// Compare two tokens in constant time. Both sides are hashed to a fixed
// length first so timingSafeEqual never leaks length differences either.
function tokensMatch(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function verifyCsrfToken(request: Request): boolean {
  const cookieHeader = request.headers.get('cookie');
  const cookieToken = cookieHeader?.match(/csrf-token=([^;]+)/)?.[1] ?? null;
  const headerToken = request.headers.get('x-csrf-token');
  if (cookieToken === null || headerToken === null) return false;
  return tokensMatch(cookieToken, headerToken);
}

export function getCsrfToken(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie');
  return cookieHeader?.match(/csrf-token=([^;]+)/)?.[1] ?? null;
}
