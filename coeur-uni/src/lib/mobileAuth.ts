import { SignJWT, jwtVerify } from "jose";
import crypto from "crypto";

const JWT_SECRET =
  process.env.JWT_SECRET || "coeur_uni_mobile_super_secret_jwt_2026";
const secretKey = new TextEncoder().encode(JWT_SECRET);

export interface MobileTokenPayload {
  id: number;
  role: string;
  status: string;
}

/**
 * Hash de mot de passe sécurisé basé sur PBKDF2 (inclus nativement dans Node.js)
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha512")
    .toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Vérification du mot de passe
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, key] = storedHash.split(":");
    if (!salt || !key) return false;
    const keyBuffer = Buffer.from(key, "hex");
    const derivedKey = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512");
    return crypto.timingSafeEqual(keyBuffer, derivedKey);
  } catch (err) {
    return false;
  }
}

/**
 * Signe un JWT pour un utilisateur mobile
 */
export async function signMobileToken(
  payload: MobileTokenPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d") // session de 30 jours pour l'application mobile
    .sign(secretKey);
}

/**
 * Vérifie le JWT de l'utilisateur mobile
 */
export async function verifyMobileToken(
  token: string
): Promise<MobileTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (!payload.id || typeof payload.id !== "number") return null;

    return {
      id: payload.id as number,
      role: (payload.role as string) || "MEMBER",
      status: (payload.status as string) || "ACTIVE",
    };
  } catch (err) {
    return null;
  }
}

/**
 * Extrait et valide l'utilisateur à partir du header Authorization: Bearer <token>
 */
export async function getMobileAuthUser(
  req: Request
): Promise<MobileTokenPayload | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.substring(7).trim();
  return verifyMobileToken(token);
}
