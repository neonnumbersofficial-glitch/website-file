import { z } from "zod";
import { eq } from "drizzle-orm";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { settings } from "@db/schema";

export const settingsRouter = createRouter({
  get: publicQuery.query(async () => {
    const db = getDb();
    let config = await db.query.settings.findFirst();
    if (!config) {
      await db.insert(settings).values({});
      config = await db.query.settings.findFirst();
    }
    return config;
  }),

  update: adminQuery
    .input(z.object({
      siteName: z.string().optional(),
      tagline: z.string().optional(),
      supportTelegram: z.string().optional(),
      supportWhatsapp: z.string().optional(),
      youtubeChannelUrl: z.string().optional(),
      telegramChannelUrl: z.string().optional(),
      normalApiEndpoint: z.string().optional(),
      vipApiEndpoint: z.string().optional(),
      apiEnabled: z.boolean().optional(),
      freeVisitsPerUserDaily: z.number().optional(),
      freeVisitsTotalDaily: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(settings).set(input).where(eq(settings.id, 1));
      return { success: true };
    }),
});
