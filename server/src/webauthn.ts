/**
 * Vérification minimale de WebAuthn (passkeys) : le parent confirme un accord avec
 * l'empreinte ou le visage de SON téléphone. Le serveur vérifie la signature :
 * un accord ne peut donc pas être forgé sans le téléphone du parent.
 *
 * Algorithmes acceptés : ES256 (-7, Android, iPhone) et RS256 (-257, Windows Hello).
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function b64urlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlDecode(text: string): Uint8Array {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function sha256(data: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', data));
}

export const SUPPORTED_ALGS = [-7, -257];

export interface StoredPasskey {
  id: string;
  publicKey: string; // SPKI, base64url
  alg: number;
}

export interface RegistrationInput {
  id: string;
  publicKey: string;
  alg: number;
  clientDataJSON: string;
}

export interface AssertionInput {
  id: string;
  clientDataJSON: string;
  authenticatorData: string;
  signature: string;
}

function checkClientData(raw: Uint8Array, type: string, challenge: string, origin: string): boolean {
  try {
    const data = JSON.parse(decoder.decode(raw));
    return data.type === type && data.challenge === challenge && data.origin === origin;
  } catch {
    return false;
  }
}

function importParams(alg: number) {
  return alg === -7
    ? { name: 'ECDSA', namedCurve: 'P-256' }
    : { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
}

function verifyParams(alg: number) {
  return alg === -7 ? { name: 'ECDSA', hash: 'SHA-256' } : { name: 'RSASSA-PKCS1-v1_5' };
}

async function importKey(publicKey: string, alg: number): Promise<CryptoKey> {
  return crypto.subtle.importKey('spki', b64urlDecode(publicKey), importParams(alg), false, ['verify']);
}

/** Inscription d'une passkey : le défi et l'origine doivent correspondre, la clé doit être lisible. */
export async function verifyRegistration(
  input: RegistrationInput,
  challenge: string,
  origin: string,
): Promise<StoredPasskey | null> {
  if (!input || typeof input.id !== 'string' || typeof input.publicKey !== 'string') return null;
  if (!SUPPORTED_ALGS.includes(input.alg)) return null;
  try {
    if (!checkClientData(b64urlDecode(input.clientDataJSON), 'webauthn.create', challenge, origin)) return null;
    await importKey(input.publicKey, input.alg);
  } catch {
    return null;
  }
  return { id: input.id, publicKey: input.publicKey, alg: input.alg };
}

/** Signature ECDSA au format DER (navigateur) vers le format brut r||s (Web Crypto). */
export function derToRaw(der: Uint8Array, size = 32): Uint8Array | null {
  let offset = 0;
  if (der[offset++] !== 0x30) return null;
  let length = der[offset++];
  if (length & 0x80) offset += length & 0x7f;
  const out = new Uint8Array(size * 2);
  for (let part = 0; part < 2; part++) {
    if (der[offset++] !== 0x02) return null;
    length = der[offset++];
    let value = der.subarray(offset, offset + length);
    offset += length;
    while (value.length > size && value[0] === 0) value = value.subarray(1);
    if (value.length > size) return null;
    out.set(value, part * size + (size - value.length));
  }
  return out;
}

/** Vérifie qu'une confirmation par empreinte vient bien de la passkey du parent. */
export async function verifyAssertion(
  passkey: StoredPasskey,
  input: AssertionInput,
  challenge: string,
  origin: string,
  rpId: string,
): Promise<boolean> {
  try {
    if (!input || input.id !== passkey.id) return false;
    const clientData = b64urlDecode(input.clientDataJSON);
    if (!checkClientData(clientData, 'webauthn.get', challenge, origin)) return false;

    const authData = b64urlDecode(input.authenticatorData);
    if (authData.length < 37) return false;
    const rpIdHash = await sha256(encoder.encode(rpId));
    for (let i = 0; i < 32; i++) if (authData[i] !== rpIdHash[i]) return false;
    const flags = authData[32];
    const userPresent = (flags & 0x01) !== 0;
    const userVerified = (flags & 0x04) !== 0; // empreinte, visage ou code de l'appareil
    if (!userPresent || !userVerified) return false;

    const clientHash = await sha256(clientData);
    const signed = new Uint8Array(authData.length + clientHash.length);
    signed.set(authData, 0);
    signed.set(clientHash, authData.length);

    let signature = b64urlDecode(input.signature);
    if (passkey.alg === -7) {
      const raw = derToRaw(signature);
      if (!raw) return false;
      signature = raw;
    }
    const key = await importKey(passkey.publicKey, passkey.alg);
    return await crypto.subtle.verify(verifyParams(passkey.alg), key, signature, signed);
  } catch {
    return false;
  }
}
