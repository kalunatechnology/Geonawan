"use client";

/**
 * Browser-side RFC 9449 DPoP (Demonstrating Proof-of-Possession) Client.
 * Generates a non-extractable ECDSA P-256 keypair stored in IndexedDB so the
 * private key stays bound to this device/browser and cannot be exported.
 */

const DB_NAME = "ge_cms_dpop_keystore";
const STORE_NAME = "keys";
const KEY_ID = "device_es256_v1";

interface StoredKeyRecord {
  id: string;
  privateKey: CryptoKey;
  publicKey: CryptoKey;
  publicJwk: JsonWebKey;
  fingerprint: string;
}

function base64UrlEncode(input: Uint8Array | ArrayBuffer | string): string {
  const bytes =
    typeof input === "string"
      ? new TextEncoder().encode(input)
      : input instanceof Uint8Array
        ? input
        : new Uint8Array(input);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function openKeyDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function computeFingerprint(jwk: JsonWebKey): Promise<string> {
  // RFC 7638 canonical JSON for EC P-256 JWK thumbprint
  const canonical = JSON.stringify({
    crv: jwk.crv,
    kty: jwk.kty,
    x: jwk.x,
    y: jwk.y,
  });
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(canonical)
  );
  return base64UrlEncode(digest);
}

let cachedRecord: StoredKeyRecord | null = null;

export async function getOrCreateDeviceKey(): Promise<StoredKeyRecord> {
  if (cachedRecord) return cachedRecord;

  const db = await openKeyDb();
  const existing = await new Promise<StoredKeyRecord | undefined>(
    (resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(KEY_ID);
      req.onsuccess = () => resolve(req.result as StoredKeyRecord | undefined);
      req.onerror = () => reject(req.error);
    }
  );

  if (existing && existing.privateKey && existing.publicJwk) {
    cachedRecord = existing;
    return existing;
  }

  // Generate non-extractable ECDSA P-256 device keypair
  const keyPair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign", "verify"]
  );

  const exportedPublic = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
  const publicJwk: JsonWebKey = {
    kty: exportedPublic.kty,
    crv: exportedPublic.crv,
    x: exportedPublic.x,
    y: exportedPublic.y,
  };
  const fingerprint = await computeFingerprint(publicJwk);

  const record: StoredKeyRecord = {
    id: KEY_ID,
    privateKey: keyPair.privateKey,
    publicKey: keyPair.publicKey,
    publicJwk,
    fingerprint,
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const req = tx.objectStore(STORE_NAME).put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });

  cachedRecord = record;
  return record;
}

export async function getDeviceKeyFingerprint(): Promise<string | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) return null;
  try {
    const rec = await getOrCreateDeviceKey();
    return rec.fingerprint;
  } catch {
    return null;
  }
}

export async function createDpopProof(
  method: string,
  url: string
): Promise<string> {
  const { privateKey, publicJwk } = await getOrCreateDeviceKey();
  const resolved = new URL(url, window.location.origin);
  const htu = `${resolved.origin}${resolved.pathname}`;

  const header = {
    typ: "dpop+jwt",
    alg: "ES256",
    jwk: publicJwk,
  };

  const payload = {
    jti: crypto.randomUUID(),
    htm: method.toUpperCase(),
    htu,
    iat: Math.floor(Date.now() / 1000),
  };

  const signingInput = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(payload)
  )}`;

  const sigBuf = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    new TextEncoder().encode(signingInput)
  );

  return `${signingInput}.${base64UrlEncode(sigBuf)}`;
}

/**
 * Drop-in replacement for `fetch` that automatically attaches an RFC 9449 DPoP proof header
 * signed by this device's non-extractable ECDSA P-256 key.
 */
export async function dpopFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const method = (init.method || "GET").toUpperCase();
  const headers = new Headers(init.headers || {});

  if (typeof window !== "undefined" && window.crypto?.subtle) {
    try {
      const proof = await createDpopProof(method, input);
      headers.set("DPoP", proof);
    } catch (err) {
      console.warn("[DPoP] Failed to attach proof:", err);
    }
  }

  return fetch(input, {
    ...init,
    headers,
  });
}
