import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { paymentMethods } from "@db/schema";

export const paymentMethodRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.query.paymentMethods.findMany({
      where: eq(paymentMethods.enabled, true),
      orderBy: [desc(paymentMethods.createdAt)],
    });
  }),

  listAdmin: adminQuery.query(async () => {
    const db = getDb();
    return db.query.paymentMethods.findMany({
      orderBy: [desc(paymentMethods.createdAt)],
    });
  }),

  create: adminQuery
    .input(z.object({
      name: z.string().min(1),
      type: z.enum(["bank", "wallet", "crypto"]),
      accountNumber: z.string().optional(),
      accountName: z.string().optional(),
      instructions: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(paymentMethods).values(input);
      return { id: Number(result[0].insertId) };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      type: z.enum(["bank", "wallet", "crypto"]).optional(),
      accountNumber: z.string().optional(),
      accountName: z.string().optional(),
      instructions: z.string().optional(),
      enabled: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const db = getDb();
      await db.update(paymentMethods).set(data).where(eq(paymentMethods.id, id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(paymentMethods).where(eq(paymentMethods.id, input.id));
      return { success: true };
    }),
});
