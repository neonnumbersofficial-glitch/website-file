import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User, LocalUser } from "@db/schema";
import { authenticateRequest } from "./kimi/auth";
import { verifyLocalToken } from "./local-auth";

export type UnifiedUser = {
  id: number;
  name: string | null;
  email: string | null;
  avatar?: string | null;
  role: "user" | "admin";
  status: "active" | "banned";
  credits: number;
  source: "oauth" | "local";
};

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: UnifiedUser;
};

function oauthToUnified(u: User): UnifiedUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatar,
    role: u.role as "user" | "admin",
    status: (u.status as "active" | "banned") || "active",
    credits: u.credits || 0,
    source: "oauth",
  };
}

function localToUnified(u: LocalUser): UnifiedUser {
  return {
    id: u.id,
    name: u.name || u.email,
    email: u.email,
    avatar: null,
    role: u.role as "user" | "admin",
    status: (u.status as "active" | "banned") || "active",
    credits: u.credits || 0,
    source: "local",
  };
}

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  // Try OAuth first
  try {
    const oauthUser = await authenticateRequest(opts.req.headers);
    if (oauthUser) {
      ctx.user = oauthToUnified(oauthUser);
      return ctx;
    }
  } catch {
    // OAuth failed, try local auth
  }

  // Fall back to local auth
  try {
    const token = opts.req.headers.get("x-local-auth-token");
    if (token) {
      const localUser = await verifyLocalToken(token);
      if (localUser) {
        ctx.user = localToUnified(localUser);
      }
    }
  } catch {
    // Local auth failed
  }

  return ctx;
}
