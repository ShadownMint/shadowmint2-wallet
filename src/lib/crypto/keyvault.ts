
export type EncryptedKeyRecord = {
  version: 1;
  address: string;
  createdAt: string;
  kdf: { name: 'PBKDF2'; iterations: number; hash: 'SHA-256'; saltB64: string; };
  crypto: { algo: 'AES-GCM'; ivB64: string; ciphertextB64: string; };
  meta?: Record<string, unknown>;
};

const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64(bytes: ArrayBuffer | Uint8Array) {
  const arr = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes;
  return btoa(String.fromCharCode(...arr));
}
function fromB64(b64: string) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

export async function deriveAesKeyFromPasscode(
  passcode: string,
  salt: Uint8Array,
  iterations = 310_000
): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(passcode), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptPrivateKeyHex(pkHex: string, passcode: string, address: string): Promise<EncryptedKeyRecord> {
  if (!pkHex.startsWith('0x') || pkHex.length !== 66) throw new Error('Invalid private key hex');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const aesKey = await deriveAesKeyFromPasscode(passcode, salt);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, enc.encode(pkHex));
  return {
    version: 1,
    address,
    createdAt: new Date().toISOString(),
    kdf: { name: 'PBKDF2', iterations: 310_000, hash: 'SHA-256', saltB64: toB64(salt) },
    crypto: { algo: 'AES-GCM', ivB64: toB64(iv), ciphertextB64: toB64(ciphertext) }
  };
}

export async function decryptPrivateKeyHex(record: EncryptedKeyRecord, passcode: string) {
  const iv = fromB64(record.crypto.ivB64);
  const salt = fromB64(record.kdf.saltB64);
  const aesKey = await deriveAesKeyFromPasscode(passcode, salt, record.kdf.iterations);
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, fromB64(record.crypto.ciphertextB64));
  return dec.decode(plaintext);
}
