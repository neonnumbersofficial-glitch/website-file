import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { createRouter, adminQuery, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { discountCoupons } from "@db/schema";

export const discountCouponRouter = createRouter({
  list: adminQuery.query(async () => {
    const db = getDb();
    return db.query.discountCoupons.findMany({
      orderBy: [desc(discountCoupons.createdAt)],
    });
  }),

  create: adminQuery
    .input(z.object({
      code: z.string().min(1),
      discountType: z.enum(["percentage", "fixed"]),
      discountValue: z.number().min(1),
      minOrder: z.number().default(0),
      maxUses: z.number().default(1),
      expiresAt: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(discountCoupons).values({
        ...input,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
      });
      return { id: Number(result[0].insertId) };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(discountCoupons).where(eq(discountCoupons.id, input.id));
      return { success: true };
    }),

  validate: publicQuery
    .input(z.object({ code: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const coupon = await db.query.discountCoupons.findFirst({
        where: eq(discountCoupons.code, input.code),
      });
      if (!coupon) return { valid: false, message: "Invalid coupon" };
      if (!coupon.enabled) return { valid: false, message: "Coupon disabled" };
      if (coupon.usedCount >= coupon.maxUses) return { valid: false, message: "Coupon expired" };
      if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return { valid: false, message: "Coupon expired" };
      return { valid: true, coupon };
    }),
});
