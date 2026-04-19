import { relations } from "drizzle-orm";
import { orders, packages, users, localUsers } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

export const localUsersRelations = relations(localUsers, ({ many }) => ({
  orders: many(orders),
}));

export const packagesRelations = relations(packages, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  package: one(packages, {
    fields: [orders.packageId],
    references: [packages.id],
  }),
}));
