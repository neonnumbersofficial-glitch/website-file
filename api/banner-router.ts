import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { banners } from "@db/schema";

export const bannerRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.query.banners.findMany({
      where: eq(banners.enabled, true),
      orderBy: [desc(banners.createdAt)],
    });
  }),

  listAdmin: adminQuery.query(async () => {
    const db = getDb();
    return db.query.banners.findMany({
      orderBy: [desc(banners.createdAt)],
    });
  }),

  create: adminQuery
    .input(z.object({
      title: z.string().min(1),
      content: z.string().min(1),
      type: z.enum(["info", "warning", "success"]).default("info"),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(banners).values(input);
      return { id: Number(result[0].insertId) };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      content: z.string().optional(),
      type: z.enum(["info", "warning", "success"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const db = getDb();
      await db.update(banners).set(data).where(eq(banners.id, id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(banners).where(eq(banners.id, input.id));
      return { success: true };
    }),

  toggle: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const banner = await db.query.banners.findFirst({ where: eq(banners.id, input.id) });
      if (!banner) throw new Error("Banner not found");
      await db.update(banners).set({ enabled: !banner.enabled }).where(eq(banners.id, input.id));
      return { enabled: !banner.enabled };
    }),
});
