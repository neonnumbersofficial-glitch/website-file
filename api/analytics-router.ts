import { sql } from "drizzle-orm";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { packages } from "@db/schema";

export const analyticsRouter = createRouter({
  dashboard: adminQuery.query(async () => {
    const db = getDb();
    const allOrders = await db.query.orders.findMany();
    const oauthUsers = await db.query.users.findMany();
    const local = await db.query.localUsers.findMany();
    const allPackages = await db.query.packages.findMany();

    const totalRevenue = allOrders.reduce((sum, o) => sum + (o.creditsUsed || 0), 0);
    const completed = allOrders.filter((o) => o.status === "completed").length;

    return {
      totalRevenue,
      totalOrders: allOrders.length,
      completed,
      totalUsers: oauthUsers.length + local.length,
      totalPackages: allPackages.length,
    };
  }),

  weeklyActivity: adminQuery.query(async () => {
    const db = getDb();
    const allOrders = await db.query.orders.findMany();
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const activity = days.map((day) => ({ day, orders: 0 }));

    allOrders.forEach((order) => {
      const date = new Date(order.createdAt);
      const dayIndex = date.getDay();
      activity[dayIndex].orders++;
    });

    return activity;
  }),

  topPackages: adminQuery.query(async () => {
    const db = getDb();
    const allOrders = await db.query.orders.findMany();
    const pkgCount: Record<number, number> = {};

    allOrders.forEach((o) => {
      pkgCount[o.packageId] = (pkgCount[o.packageId] || 0) + 1;
    });

    const sorted = Object.entries(pkgCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const result = [];
    for (const [pkgId, count] of sorted) {
      const pkg = await db.query.packages.findFirst({
        where: sql`${packages.id} = ${Number(pkgId)}`,
      });
      if (pkg) {
        result.push({ name: pkg.name, orders: count });
      }
    }

    return result;
  }),

  orderBreakdown: adminQuery.query(async () => {
    const db = getDb();
    const allOrders = await db.query.orders.findMany();
    return {
      completed: allOrders.filter((o) => o.status === "completed").length,
      pending: allOrders.filter((o) => o.status === "pending").length,
      approved: allOrders.filter((o) => o.status === "approved").length,
      rejected: allOrders.filter((o) => o.status === "rejected").length,
    };
  }),
});
