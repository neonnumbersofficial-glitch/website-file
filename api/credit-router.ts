import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { createRouter, authedQuery, adminQuery, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { creditCoupons, users, localUsers } from "@db/schema";

function generateCouponCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "EXU-";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export const creditRouter = createRouter({
  redeem: authedQuery
    .input(z.object({ code: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const coupon = await db.query.creditCoupons.findFirst({
        where: eq(creditCoupons.code, input.code),
      });
      if (!coupon) throw new Error("Invalid coupon code");
      if (coupon.redeemed) throw new Error("Coupon already redeemed");

      await db.update(creditCoupons)
        .set({ redeemed: true, redeemedBy: ctx.user.id, redeemedAt: new Date() })
        .where(eq(creditCoupons.id, coupon.id));

      // Add credits to user
      if (ctx.user.source === "oauth") {
        const user = await db.query.users.findFirst({ where: eq(users.id, ctx.user.id) });
        if (user) {
          await db.update(users).set({ credits: (user.credits || 0) + coupon.credits }).where(eq(users.id, ctx.user.id));
        }
      } else {
        const user = await db.query.localUsers.findFirst({ where: eq(localUsers.id, ctx.user.id) });
        if (user) {
          await db.update(localUsers).set({ credits: (user.credits || 0) + coupon.credits }).where(eq(localUsers.id, ctx.user.id));
        }
      }

      return { credits: coupon.credits };
    }),

  getBalance: publicQuery.query(async ({ ctx }) => {
    if (!ctx.user) return { credits: 0 };
    return { credits: ctx.user.credits };
  }),

  generateCoupons: adminQuery
    .input(z.object({ credits: z.number().min(1), count: z.number().min(1).max(100) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const codes: string[] = [];
      for (let i = 0; i < input.count; i++) {
        const code = generateCouponCode();
        codes.push(code);
        await db.insert(creditCoupons).values({ code, credits: input.credits });
      }
      return { codes };
    }),

  listCoupons: adminQuery.query(async () => {
    const db = getDb();
    return db.query.creditCoupons.findMany({
      orderBy: [desc(creditCoupons.createdAt)],
    });
  }),

  deleteRedeemed: adminQuery.mutation(async () => {
    const db = getDb();
    await db.delete(creditCoupons).where(eq(creditCoupons.redeemed, true));
    return { success: true };
  }),
});
