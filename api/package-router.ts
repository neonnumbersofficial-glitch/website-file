import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { packages } from "@db/schema";

export const packageRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.query.packages.findMany({
      where: eq(packages.enabled, true),
      orderBy: [asc(packages.sortOrder)],
    });
  }),

  listAdmin: adminQuery.query(async () => {
    const db = getDb();
    return db.query.packages.findMany({
      orderBy: [asc(packages.sortOrder)],
    });
  }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1),
        serviceType: z.enum(["visit", "tcp"]),
        region: z.enum(["bd", "in"]).optional(),
        connectionType: z.enum(["guild", "friend"]).optional(),
        price: z.number().min(0),
        priceTaka: z.number().min(0),
        features: z.array(z.string()),
        image: z.string().optional(),
        sortOrder: z.number().default(0),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(packages).values(input);
      return { id: Number(result[0].insertId) };
    }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        serviceType: z.enum(["visit", "tcp"]).optional(),
        region: z.enum(["bd", "in"]).nullable().optional(),
        connectionType: z.enum(["guild", "friend"]).nullable().optional(),
        price: z.number().min(0).optional(),
        priceTaka: z.number().min(0).optional(),
        features: z.array(z.string()).optional(),
        image: z.string().optional(),
        enabled: z.boolean().optional(),
        sortOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const db = getDb();
      await db.update(packages).set(data).where(eq(packages.id, id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(packages).where(eq(packages.id, input.id));
      return { success: true };
    }),

  toggle: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const pkg = await db.query.packages.findFirst({
        where: eq(packages.id, input.id),
      });
      if (!pkg) throw new Error("Package not found");
      await db.update(packages)
        .set({ enabled: !pkg.enabled })
        .where(eq(packages.id, input.id));
      return { enabled: !pkg.enabled };
    }),
});
