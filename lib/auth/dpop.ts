import {
  calculateJwkThumbprint,
  decodeProtectedHeader,
  importJWK,
  jwtVerify,
  type JWK,
} from "jose";

const MAX_CLOCK_SKEW_SECONDS = 120;

// In-memory replay protection cache for DPoP jti (with TTL cleanup)
const globalForDpop = globalThis as unknown as {
  dpopJtiCache?: Map<string, number>;
};
const seenJti = globalForDpop.dpopJtiCache ?? new Map<string, number>();
if (process.env.NODE_ENV !== "production") {
  globalForDpop.dpopJtiCache = seenJti;
}

function cleanupSeenJti(nowMs: number) {
  if (seenJti.size < 500) return;
  for (const [k, exp] of seenJti.entries()) {
    if (exp <= nowMs) seenJti.delete(k);
  }
}

export interface VerifiedDpopProof {
  jkt: string;
  jti: string;
  htm: string;
  htu: string;
  iat: number;
}

export class DpopError extends Error {
  readonly statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = "DpopError";
    this.statusCode = statusCode;
  }
}

function normalizeHtu(rawUrl: string): string {
  const u = new URL(rawUrl);
  return `${u.origin}${u.pathname}`;
}

/**
 * Verifies an RFC 9449 DPoP Proof JWT sent in the `DPoP` HTTP header.
 * Returns the JWK SHA-256 thumbprint (`jkt`) bound to the client's cryptographic key.
 */
export async function verifyDpopProof(params: {
  proofHeader: string | null;
  expectedMethod: string;
  expectedUrl: string;
}): Promise<VerifiedDpopProof> {
  const { proofHeader, expectedMethod, expectedUrl } = params;
  if (!proofHeader || proofHeader.trim().length === 0) {
    throw new DpopError("Missing DPoP proof header", 401);
  }

  let header: ReturnType<typeof decodeProtectedHeader>;
  try {
    header = decodeProtectedHeader(proofHeader);
  } catch {
    throw new DpopError("Malformed DPoP proof header", 401);
  }

  if (header.typ !== "dpop+jwt") {
    throw new DpopError("Invalid DPoP typ (expected dpop+jwt)", 401);
  }

  if (header.alg !== "ES256") {
    throw new DpopError("Unsupported DPoP algorithm (expected ES256)", 401);
  }

  const jwk = header.jwk as JWK | undefined;
  if (!jwk || jwk.kty !== "EC" || jwk.crv !== "P-256" || !jwk.x || !jwk.y) {
    throw new DpopError("Invalid DPoP public JWK", 401);
  }

  // Reject private key leakage in header
  if ("d" in jwk && jwk.d) {
    throw new DpopError("Private JWK must never be sent in DPoP header", 400);
  }

  let publicKey: Awaited<ReturnType<typeof importJWK>>;
  try {
    publicKey = await importJWK(jwk, "ES256");
  } catch {
    throw new DpopError("Failed to import DPoP public key", 401);
  }

  let payload: Record<string, unknown>;
  try {
    const verified = await jwtVerify(proofHeader, publicKey, {
      algorithms: ["ES256"],
      typ: "dpop+jwt",
    });
    payload = verified.payload as Record<string, unknown>;
  } catch {
    throw new DpopError("Invalid DPoP cryptographic signature", 401);
  }

  const jti = String(payload.jti || "");
  const htm = String(payload.htm || "").toUpperCase();
  const htu = String(payload.htu || "");
  const iat = Number(payload.iat || 0);

  if (!jti || !htm || !htu || !iat) {
    throw new DpopError("Incomplete DPoP claims", 401);
  }

  if (htm !== expectedMethod.toUpperCase()) {
    throw new DpopError("DPoP htm mismatch", 401);
  }

  try {
    const expectedNorm = normalizeHtu(expectedUrl);
    const actualNorm = normalizeHtu(htu);
    if (expectedNorm !== actualNorm) {
      // Allow same pathname if behind local proxy with different host header
      const expPath = new URL(expectedNorm).pathname;
      const actPath = new URL(actualNorm).pathname;
      if (expPath !== actPath) {
        throw new DpopError("DPoP htu mismatch", 401);
      }
    }
  } catch (err) {
    if (err instanceof DpopError) throw err;
    throw new DpopError("Invalid DPoP htu URL", 401);
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - iat) > MAX_CLOCK_SKEW_SECONDS) {
    throw new DpopError("DPoP proof expired or clock skew too large", 401);
  }

  const nowMs = Date.now();
  cleanupSeenJti(nowMs);
  if (seenJti.has(jti)) {
    throw new DpopError("DPoP proof replay detected", 401);
  }
  seenJti.set(jti, nowMs + MAX_CLOCK_SKEW_SECONDS * 2 * 1000);

  const jkt = await calculateJwkThumbprint(jwk, "sha256");

  return { jkt, jti, htm, htu, iat };
}
