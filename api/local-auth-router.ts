import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { localUsers } from "@db/schema";
import { hashPassword, comparePassword, generateToken, verifyLocalToken } from "./local-auth";

export const localAuthRouter = createRouter({
  signup: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db.query.localUsers.findFirst({
        where: eq(localUsers.email, input.email),
      });
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "Email already registered" });
      }
      const passwordHash = await hashPassword(input.password);
      const result = await db.insert(localUsers).values({
        email: input.email,
        passwordHash,
        name: input.name || input.email.split("@")[0],
      });
      const userId = Number(result[0].insertId);
      const user = await db.query.localUsers.findFirst({
        where: eq(localUsers.id, userId),
      });
      if (!user) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create user" });
      const token = generateToken(user);
      return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
    }),

  login: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const user = await db.query.localUsers.findFirst({
        where: eq(localUsers.email, input.email),
      });
      if (!user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
      }
      const valid = await comparePassword(input.password, user.passwordHash);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
      }
      if (user.status === "banned") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Account banned" });
      }
      const token = generateToken(user);
      return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
    }),

  me: publicQuery.query(async ({ ctx }) => {
    const token = ctx.req.headers.get("x-local-auth-token");
    if (!token) return null;
    const user = await verifyLocalToken(token);
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      credits: user.credits,
      source: "local" as const,
    };
  }),
});
