import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "dev-secret-change-me-in-production"
);
const ALG = "HS256";

export const ADMIN_COOKIE = "bb_admin";
export const CUSTOMER_COOKIE = "bb_customer";

export interface AdminSession {
  uid: number;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

export interface CustomerSession {
  uid: number;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

export async function signAdmin(payload: Omit<AdminSession, "iat" | "exp">) {
  return await new SignJWT({ ...payload, role: "admin" })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyAdmin(token?: string): Promise<AdminSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET, { algorithms: [ALG] });
    if ((payload as { role?: string }).role !== "admin") return null;
    return payload as unknown as AdminSession;
  } catch {
    return null;
  }
}

export async function signCustomer(
  payload: Omit<CustomerSession, "iat" | "exp">
) {
  return await new SignJWT({ ...payload, role: "customer" })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(SECRET);
}

export async function verifyCustomer(
  token?: string
): Promise<CustomerSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET, { algorithms: [ALG] });
    if ((payload as { role?: string }).role !== "customer") return null;
    return payload as unknown as CustomerSession;
  } catch {
    return null;
  }
}
