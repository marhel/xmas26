// Delad kryptomodul för POC-bygget (Node) och klienten (webbläsare).
// Samma WebCrypto-API i båda: globalThis.crypto.subtle (Node >= 20).
// Format för allt krypterat: IV (12 byte) || AES-GCM-ciphertext (+16 byte tag).

export const DEFAULT_ITERATIONS = 500000;
export const SALT = 'xmas26';

const subtle = () => {
  if (!globalThis.crypto?.subtle) {
    throw new Error('crypto.subtle saknas (osäker kontext eller gammal webbläsare)');
  }
  return globalThis.crypto.subtle;
};

const enc = new TextEncoder();

export function normalizeCode(str) {
  return String(str ?? '')
    .toLowerCase()
    .trim()
    .split(/[-+_\s.,]+/)
    .filter(Boolean)
    .join('-');
}

export function hex(bytes) {
  return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function hexToBytes(h) {
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.slice(2 * i, 2 * i + 2), 16);
  return out;
}

export async function importAesKey(raw) {
  return importAesKeyInternal(raw, false);
}

export function randomBytes(n) {
  return globalThis.crypto.getRandomValues(new Uint8Array(n));
}

export async function hmacRaw(masterBits, label) {
  return hmacBytes(masterBits, enc.encode(label));
}

async function hmacBytes(keyBits, data) {
  const key = await subtle().importKey(
    'raw', keyBits, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await subtle().sign('HMAC', key, data));
}

async function importAesKeyInternal(raw, extractable = false) {
  return subtle().importKey('raw', raw, { name: 'AES-GCM' }, extractable, ['encrypt', 'decrypt']);
}

export async function exportKeyRaw(key) {
  return new Uint8Array(await subtle().exportKey('raw', key));
}

// kod ──PBKDF2──► master ──HMAC──► { kodnyckel, filnamn }
// Filnamnet härleds efter PBKDF2 – annars kan koden brute-forcas billigt mot publika filnamn.
export async function deriveFromCode(code, iterations = DEFAULT_ITERATIONS) {
  const canonical = normalizeCode(code);
  const baseKey = await subtle().importKey(
    'raw', enc.encode(canonical), 'PBKDF2', false, ['deriveBits']);
  const master = await subtle().deriveBits(
    { name: 'PBKDF2', salt: enc.encode(SALT), iterations, hash: 'SHA-256' },
    baseKey, 256);
  const key = await importAesKeyInternal(await hmacRaw(master, 'nyckel'), false);
  const fileName = hex(await hmacRaw(master, 'fil')).slice(0, 32);
  return { key, fileName, canonical };
}

// Dagnyckel ur huvudhemligheten: K_d = HMAC(master, "dec" + d) – samma vid ombyggen.
// Extractable så bygget kan lagra raw-nyckeln i den krypterade nyckelfilen.
export async function deriveDayKey(masterSecret, day) {
  return importAesKeyInternal(await hmacRaw(masterSecret, 'dec' + day), true);
}

// Med ivKey (bygget): syntetiskt IV = HMAC(ivKey, data)[0..12] – samma klartext ger samma
// chiffertext (oförändrade filer förblir byte-identiska vid ombygge), olika klartext olika IV.
// Utan ivKey: slumpat IV.
export async function encrypt(key, data, ivKey = null) {
  const iv = ivKey ? (await hmacBytes(ivKey, data)).slice(0, 12) : randomBytes(12);
  const ct = await subtle().encrypt({ name: 'AES-GCM', iv }, key, data);
  const out = new Uint8Array(12 + ct.byteLength);
  out.set(iv);
  out.set(new Uint8Array(ct), 12);
  return out;
}

export async function decrypt(key, data) {
  const iv = data.slice(0, 12);
  const ct = data.slice(12);
  const plain = await subtle().decrypt({ name: 'AES-GCM', iv }, key, ct);
  return new Uint8Array(plain);
}
