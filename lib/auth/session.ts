import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DpopError, verifyDpopProof } from "./dpop";

const SESSION_COOKIE_NAME = "ge_cms_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type Permission =
  | "UPLOAD_MEDIA"
  | "VIEW_MEDIA"
  | "VIEW_PRIVATE_MEDIA"
  | "UPDATE_MEDIA_METADATA"
  | "REPLACE_MEDIA"
  | "ARCHIVE_MEDIA"
  | "DELETE_MEDIA"
  | "MANAGE_ARTICLES"
  | "PUBLISH_ARTICLES"
  | "MANAGE_TAXONOMY"
  | "MANAGE_MAINTENANCE"
  | "MANAGE_USERS";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: [
    "UPLOAD_MEDIA",
    "VIEW_MEDIA",
    "VIEW_PRIVATE_MEDIA",
    "UPDATE_MEDIA_METADATA",
    "REPLACE_MEDIA",
    "ARCHIVE_MEDIA",
    "DELETE_MEDIA",
    "MANAGE_ARTICLES",
    "PUBLISH_ARTICLES",
    "MANAGE_TAXONOMY",
    "MANAGE_MAINTENANCE",
    "MANAGE_USERS",
  ],
  EDITOR: [
    "UPLOAD_MEDIA",
    "VIEW_MEDIA",
    "VIEW_PRIVATE_MEDIA",
    "UPDATE_MEDIA_METADATA",
    "REPLACE_MEDIA",
    "ARCHIVE_MEDIA",
    "DELETE_MEDIA",
    "MANAGE_ARTICLES",
    "PUBLISH_ARTICLES",
    "MANAGE_TAXONOMY",
  ],
  AUTHOR: [
    "UPLOAD_MEDIA",
    "VIEW_MEDIA",
    "UPDATE_MEDIA_METADATA",
    "MANAGE_ARTICLES",
  ],
  VIEWER: ["VIEW_MEDIA"],
};

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  /** RFC 9449 cnf.jkt — SHA-256 JWK Thumbprint binding this session to a specific device key */
  dpopJkt?: string;
}

function getAuthSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "dev-only-insecure-secret-change-in-production";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const claims: Record<string, unknown> = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
  if (user.dpopJkt) {
    claims.cnf = { jkt: user.dpopJkt };
  }

  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (!payload.sub || !payload.email || !payload.role) {
      return null;
    }
    const cnf = payload.cnf as { jkt?: string } | undefined;
    return {
      id: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name || ""),
      role: payload.role as UserRole,
      dpopJkt: cnf?.jkt ? String(cnf.jkt) : undefined,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await createSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const parsed = await verifySessionToken(token);
  if (!parsed) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: parsed.id },
    select: { id: true, email: true, name: true, role: true, isActive: true },
  });

  if (!dbUser || !dbUser.isActive) return null;
  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
    dpopJkt: parsed.dpopJkt,
  };
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export async function requirePermission(
  permission: Permission
): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Unauthorized", 401);
  }
  if (!hasPermission(user.role, permission)) {
    throw new AuthError("Forbidden: insufficient permissions", 403);
  }
  return user;
}

/**
 * Enforces both RBAC permission AND RFC 9449 DPoP device-key binding on API requests.
 * If the session token carries `cnf.jkt`, the request MUST present a valid `DPoP` proof
 * signed by the exact same device key, preventing stolen-cookie replay attacks.
 */
export async function requireDpopPermission(
  req: NextRequest,
  permission: Permission
): Promise<SessionUser> {
  const user = await requirePermission(permission);

  if (user.dpopJkt) {
    try {
      const proof = await verifyDpopProof({
        proofHeader: req.headers.get("dpop"),
        expectedMethod: req.method,
        expectedUrl: req.url,
      });

      if (proof.jkt !== user.dpopJkt) {
        throw new AuthError(
          "DPoP device binding mismatch: token tidak cocok dengan kunci perangkat ini",
          401
        );
      }
    } catch (err) {
      if (err instanceof AuthError) throw err;
      if (err instanceof DpopError) {
        throw new AuthError(`DPoP verification failed: ${err.message}`, 401);
      }
      throw new AuthError("DPoP verification failed", 401);
    }
  }

  return user;
}

export class AuthError extends Error {
  readonly statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}
