/**
 * End-to-end encryption via Web Crypto API (window.crypto.subtle).
 *
 * Protocol:
 *  - Each user has an ECDH P-256 key pair.  Public key is uploaded to the backend once.
 *  - When two users open a shared room, each derives the same AES-256-GCM shared secret
 *    using ECDH(myPrivateKey, peerPublicKey).  ECDH is commutative: both sides get the
 *    same 256-bit secret without ever transmitting it.
 *  - Every message is encrypted with AES-256-GCM + a random 12-byte IV.
 *  - Wire format (stored in olmBody):  base64( IV[12] | ciphertext )
 *
 * No libraries — only browser-native SubtleCrypto.
 */

const KEY_STORAGE_PREFIX = 'sevaconnect_ecdh_';

// ─── Key Generation & Persistence ────────────────────────────────────────────

/** Generate a fresh ECDH P-256 key pair and persist it to localStorage. */
export async function generateAndStoreKeyPair(userId: string): Promise<CryptoKeyPair> {
  const pair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,          // extractable — needed to export for storage
    ['deriveKey'],
  );

  const [pubJwk, privJwk] = await Promise.all([
    crypto.subtle.exportKey('jwk', pair.publicKey),
    crypto.subtle.exportKey('jwk', pair.privateKey),
  ]);

  localStorage.setItem(`${KEY_STORAGE_PREFIX}pub_${userId}`, JSON.stringify(pubJwk));
  localStorage.setItem(`${KEY_STORAGE_PREFIX}priv_${userId}`, JSON.stringify(privJwk));

  return pair;
}

/** Load a persisted key pair from localStorage, or generate one if absent. */
export async function loadOrGenerateKeyPair(userId: string): Promise<{ pair: CryptoKeyPair; publicKeyJwk: JsonWebKey }> {
  const pubRaw = localStorage.getItem(`${KEY_STORAGE_PREFIX}pub_${userId}`);
  const privRaw = localStorage.getItem(`${KEY_STORAGE_PREFIX}priv_${userId}`);

  if (pubRaw && privRaw) {
    const pubJwk: JsonWebKey = JSON.parse(pubRaw);
    const privJwk: JsonWebKey = JSON.parse(privRaw);

    const [publicKey, privateKey] = await Promise.all([
      crypto.subtle.importKey('jwk', pubJwk, { name: 'ECDH', namedCurve: 'P-256' }, true, []),
      crypto.subtle.importKey('jwk', privJwk, { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']),
    ]);

    return { pair: { publicKey, privateKey }, publicKeyJwk: pubJwk };
  }

  // First visit — generate fresh pair
  const pair = await generateAndStoreKeyPair(userId);
  const pubJwk = JSON.parse(localStorage.getItem(`${KEY_STORAGE_PREFIX}pub_${userId}`)!);
  return { pair, publicKeyJwk: pubJwk };
}

// ─── Shared Secret Derivation ─────────────────────────────────────────────────

/** Import a peer's public key from JWK string (as returned by the backend). */
export async function importPeerPublicKey(jwkString: string): Promise<CryptoKey> {
  const jwk: JsonWebKey = JSON.parse(jwkString);
  return crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],   // public keys have no usages in ECDH
  );
}

/**
 * Derive a shared AES-256-GCM key from our private key and the peer's public key.
 * Both sides derive the SAME key — ECDH(A_priv, B_pub) === ECDH(B_priv, A_pub).
 */
export async function deriveSharedKey(myPrivateKey: CryptoKey, peerPublicKey: CryptoKey): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    { name: 'ECDH', public: peerPublicKey },
    myPrivateKey,
    { name: 'AES-GCM', length: 256 },
    false,          // not extractable — key never leaves SubtleCrypto
    ['encrypt', 'decrypt'],
  );
}

// ─── Encrypt / Decrypt ────────────────────────────────────────────────────────

/**
 * Encrypt plaintext with AES-256-GCM.
 * Returns base64( IV[12 bytes] | ciphertext ) — safe to store as olmBody.
 */
export async function encryptMessage(sharedKey: CryptoKey, plaintext: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    sharedKey,
    encoded,
  );

  // Concatenate IV + ciphertext into one buffer, then base64-encode
  const combined = new Uint8Array(iv.byteLength + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.byteLength);

  return btoa(String.fromCharCode(...combined));
}

/**
 * Decrypt a base64( IV | ciphertext ) string produced by encryptMessage.
 * Returns plaintext string, or null on failure (wrong key / tampered data).
 */
export async function decryptMessage(sharedKey: CryptoKey, olmBody: string): Promise<string | null> {
  try {
    const combined = Uint8Array.from(atob(olmBody), (c) => c.charCodeAt(0));
    const iv = combined.slice(0, 12);
    const ciphertext = combined.slice(12);

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      sharedKey,
      ciphertext,
    );

    return new TextDecoder().decode(decrypted);
  } catch {
    // Authentication tag mismatch or wrong key
    return null;
  }
}
