import { z } from "zod";
import { eq } from "drizzle-orm";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { users, localUsers } from "@db/schema";

export const userRouter = createRouter({
  list: adminQuery.query(async () => {
    const db = getDb();
    const oauthUsers = await db.query.users.findMany();
    const local = await db.query.localUsers.findMany();
    const allUsers = [
      ...oauthUsers.map((u) => ({ ...u, source: "oauth" as const })),
      ...local.map((u) => ({ ...u, source: "local" as const })),
    ];
    return allUsers;
  }),

  stats: adminQuery.query(async () => {
    const db = getDb();
    const oauthUsers = await db.query.users.findMany();
    const local = await db.query.localUsers.findMany();
    const all = [...oauthUsers, ...local];
    return {
      total: all.length,
      admins: all.filter((u) => u.role === "admin").length,
      active: all.filter((u) => u.status === "active").length,
      banned: all.filter((u) => u.status === "banned").length,
    };
  }),

  makeAdmin: adminQuery
    .input(z.object({ id: z.number(), source: z.enum(["oauth", "local"]) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      if (input.source === "oauth") {
        await db.update(users).set({ role: "admin" }).where(eq(users.id, input.id));
      } else {
        await db.update(localUsers).set({ role: "admin" }).where(eq(localUsers.id, input.id));
      }
      return { success: true };
    }),

  ban: adminQuery
    .input(z.object({ id: z.number(), source: z.enum(["oauth", "local"]) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      if (input.source === "oauth") {
        await db.update(users).set({ status: "banned" }).where(eq(users.id, input.id));
      } else {
        await db.update(localUsers).set({ status: "banned" }).where(eq(localUsers.id, input.id));
      }
      return { success: true };
    }),

  unban: adminQuery
    .input(z.object({ id: z.number(), source: z.enum(["oauth", "local"]) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      if (input.source === "oauth") {
        await db.update(users).set({ status: "active" }).where(eq(users.id, input.id));
      } else {
        await db.update(localUsers).set({ status: "active" }).where(eq(localUsers.id, input.id));
      }
      return { success: true };
    }),
});
