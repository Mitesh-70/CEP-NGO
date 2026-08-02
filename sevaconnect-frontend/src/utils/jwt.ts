/**
 * Decodes the payload of a JWT (the middle base64 segment).
 * Does NOT verify the signature — only use for client-side display logic,
 * never for authorization decisions.
 */
export function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

/**
 * Returns the userId embedded in the access_token cookie,
 * without making a network request.
 *
 * The JWT `sub` claim is the user's database ID.
 * The JWT payload is base64-encoded, NOT encrypted — it is safe to read on the client.
 */
export function getMyUserIdFromToken(): string | null {
  if (typeof document === 'undefined') return null;
  const nameEQ = 'access_token=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i].trim();
    if (c.indexOf(nameEQ) === 0) {
      const token = c.substring(nameEQ.length);
      const payload = decodeJwtPayload(token);
      return payload?.sub ?? null;
    }
  }
  return null;
}

export function getAccessTokenFromCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const nameEQ = 'access_token=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i].trim();
    if (c.indexOf(nameEQ) === 0) {
      return c.substring(nameEQ.length);
    }
  }
  return null;
}
