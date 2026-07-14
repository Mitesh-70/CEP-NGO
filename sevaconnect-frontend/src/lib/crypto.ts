const ENCRYPTION_PREFIX = 'E2EE:';

/**
 * Derives a CryptoKey from a secret passphrase (e.g. combined user IDs)
 */
async function getCryptoKey(passphrase: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const rawKey = enc.encode(passphrase);
  const hash = await crypto.subtle.digest('SHA-256', rawKey);
  return crypto.subtle.importKey(
    'raw',
    hash,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt'],
  );
}

/**
 * Encrypts cleartext using AES-GCM.
 * Returns a base64 encoded string: E2EE:IV:Ciphertext
 */
export async function encryptText(
  cleartext: string,
  secretKey: string,
): Promise<string> {
  try {
    const key = await getCryptoKey(secretKey);
    const enc = new TextEncoder();
    const encoded = enc.encode(cleartext);
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const ciphertextBuffer = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded,
    );

    const ciphertext = btoa(
      String.fromCharCode(...new Uint8Array(ciphertextBuffer)),
    );
    const ivBase64 = btoa(String.fromCharCode(...iv));

    return `${ENCRYPTION_PREFIX}${ivBase64}:${ciphertext}`;
  } catch (e) {
    console.error('Encryption error:', e);
    return cleartext;
  }
}

/**
 * Decrypts ciphertext (E2EE:IV:Ciphertext) using AES-GCM.
 *
 * Returns the decrypted plaintext on success.
 * If the content is not E2EE-prefixed, it is returned as-is (backward compat with plaintext seed msgs).
 * If decryption fails (wrong key / tampered), returns a friendly placeholder instead of an error string.
 */
export async function decryptText(
  ciphertextWithIv: string,
  secretKey: string,
): Promise<string> {
  const trimmed = (ciphertextWithIv ?? '').trim();

  // Not an E2EE message — return raw (handles legacy plaintext seed messages)
  if (!trimmed || !trimmed.startsWith(ENCRYPTION_PREFIX)) {
    return trimmed;
  }

  try {
    const key = await getCryptoKey(secretKey);
    const parts = trimmed.substring(ENCRYPTION_PREFIX.length).split(':');

    // Malformed payload — show raw
    if (parts.length !== 2) return trimmed;

    const ivBytes = new Uint8Array(
      [...atob(parts[0])].map((c) => c.charCodeAt(0)),
    );
    const ciphertextBytes = new Uint8Array(
      [...atob(parts[1])].map((c) => c.charCodeAt(0)),
    );

    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes },
      key,
      ciphertextBytes,
    );

    const dec = new TextDecoder();
    return dec.decode(decryptedBuffer);
  } catch {
    // Decryption failed — likely old message encrypted with a stale key.
    // Show a gentle placeholder instead of a scary error string.
    console.warn('[E2EE] Decryption failed — key mismatch or stale ciphertext');
    return '🔒 (Encrypted with a different session key)';
  }
}
