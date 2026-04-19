import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { getDb } from "./queries/connection";
import { localUsers } from "@db/schema";
import type { LocalUser } from "@db/schema";

const JWT_SECRET = process.env.LOCAL_AUTH_SECRET || "exu-local-auth-secret-key-2026";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(user: LocalUser): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "30d" }
  );
}

export async function verifyLocalToken(token: string): Promise<LocalUser | null> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number };
    const db = getDb();
    const user = await db.query.localUsers.findFirst({
      where: eq(localUsers.id, decoded.id),
    });
    return user || null;
  } catch {
    return null;
  }
}
