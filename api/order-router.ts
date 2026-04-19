import { z } from "zod";
import { eq, desc, and } from "drizzle-orm";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { orders, packages, users, localUsers } from "@db/schema";

function generateTrxId() {
  return `CR-${Date.now()}`;
}

export const orderRouter = createRouter({
  create: authedQuery
    .input(
      z.object({
        packageId: z.number(),
        guildId: z.string().optional(),
        telegram: z.string().optional(),
        whatsapp: z.string().optional(),
        paymentMethod: z.enum(["credits", "cash"]).default("credits"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const pkg = await db.query.packages.findFirst({
        where: eq(packages.id, input.packageId),
      });
      if (!pkg) throw new Error("Package not found");

      const userId = ctx.user.id;
      const userType = ctx.user.source;

      // Deduct credits if paying with credits
      if (input.paymentMethod === "credits" && pkg.price > 0) {
        if (ctx.user.source === "oauth") {
          const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
          if (!user || (user.credits || 0) < pkg.price) {
            throw new Error("Insufficient credits");
          }
          await db.update(users).set({ credits: (user.credits || 0) - pkg.price }).where(eq(users.id, userId));
        } else {
          const user = await db.query.localUsers.findFirst({ where: eq(localUsers.id, userId) });
          if (!user || (user.credits || 0) < pkg.price) {
            throw new Error("Insufficient credits");
          }
          await db.update(localUsers).set({ credits: (user.credits || 0) - pkg.price }).where(eq(localUsers.id, userId));
        }
      }

      const trxId = generateTrxId();
      const result = await db.insert(orders).values({
        trxId,
        userId,
        userType,
        packageId: input.packageId,
        guildId: input.guildId,
        telegram: input.telegram,
        whatsapp: input.whatsapp,
        paymentMethod: input.paymentMethod,
        creditsUsed: pkg.price,
      });

      return { id: Number(result[0].insertId), trxId };
    }),

  list: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const userOrders = await db.query.orders.findMany({
      where: and(
        eq(orders.userId, ctx.user.id),
        eq(orders.userType, ctx.user.source)
      ),
      orderBy: [desc(orders.createdAt)],
      with: {
        package: true,
      },
    });
    return userOrders;
  }),

  listAdmin: adminQuery.query(async () => {
    const db = getDb();
    return db.query.orders.findMany({
      orderBy: [desc(orders.createdAt)],
      with: {
        package: true,
      },
    });
  }),

  updateStatus: adminQuery
    .input(z.object({ id: z.number(), status: z.enum(["pending", "approved", "completed", "rejected"]) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(orders).set({ status: input.status }).where(eq(orders.id, input.id));
      return { success: true };
    }),

  markComplete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(orders).set({ status: "completed" }).where(eq(orders.id, input.id));
      return { success: true };
    }),

  deleteAll: adminQuery.mutation(async () => {
    const db = getDb();
    await db.delete(orders);
    return { success: true };
  }),
});
