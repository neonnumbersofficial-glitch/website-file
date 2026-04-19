import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  int,
  boolean,
  json,
  bigint,
} from "drizzle-orm/mysql-core";

// OAuth users (Kimi login)
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  status: mysqlEnum("status", ["active", "banned"]).default("active").notNull(),
  credits: int("credits").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

// Local auth users (admin login)
export const localUsers = mysqlTable("local_users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  status: mysqlEnum("status", ["active", "banned"]).default("active").notNull(),
  credits: int("credits").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

// Packages
export const packages = mysqlTable("packages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  serviceType: mysqlEnum("serviceType", ["visit", "tcp"]).notNull(),
  region: mysqlEnum("region", ["bd", "in"]),
  connectionType: mysqlEnum("connectionType", ["guild", "friend"]),
  price: int("price").default(0).notNull(),
  priceTaka: int("priceTaka").default(0).notNull(),
  features: json("features").$type<string[]>().notNull(),
  image: varchar("image", { length: 500 }),
  enabled: boolean("enabled").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Orders
export const orders = mysqlTable("orders", {
  id: serial("id").primaryKey(),
  trxId: varchar("trxId", { length: 50 }).notNull().unique(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  userType: mysqlEnum("userType", ["oauth", "local"]).notNull(),
  packageId: bigint("packageId", { mode: "number", unsigned: true }).notNull(),
  guildId: varchar("guildId", { length: 100 }),
  telegram: varchar("telegram", { length: 100 }),
  whatsapp: varchar("whatsapp", { length: 50 }),
  status: mysqlEnum("status", ["pending", "approved", "completed", "rejected"]).default("pending").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["credits", "cash"]).default("credits").notNull(),
  creditsUsed: int("creditsUsed").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Credit coupons
export const creditCoupons = mysqlTable("credit_coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  credits: int("credits").notNull(),
  redeemed: boolean("redeemed").default(false).notNull(),
  redeemedBy: bigint("redeemedBy", { mode: "number", unsigned: true }),
  redeemedAt: timestamp("redeemedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Discount coupons
export const discountCoupons = mysqlTable("discount_coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  discountType: mysqlEnum("discountType", ["percentage", "fixed"]).notNull(),
  discountValue: int("discountValue").notNull(),
  minOrder: int("minOrder").default(0).notNull(),
  maxUses: int("maxUses").default(1).notNull(),
  usedCount: int("usedCount").default(0).notNull(),
  expiresAt: timestamp("expiresAt"),
  enabled: boolean("enabled").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Banners
export const banners = mysqlTable("banners", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  type: mysqlEnum("type", ["info", "warning", "success"]).default("info").notNull(),
  enabled: boolean("enabled").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Settings
export const settings = mysqlTable("settings", {
  id: int("id").primaryKey().default(1),
  siteName: varchar("siteName", { length: 255 }).default("EXU X MAFU TCP & VISIT & LIKE SERVER"),
  tagline: varchar("tagline", { length: 255 }).default("FASTEST DELIVERY"),
  supportTelegram: varchar("supportTelegram", { length: 100 }).default("@EXUCODR"),
  supportWhatsapp: varchar("supportWhatsapp", { length: 50 }).default("+8801346-498005"),
  youtubeChannelUrl: varchar("youtubeChannelUrl", { length: 500 }),
  telegramChannelUrl: varchar("telegramChannelUrl", { length: 500 }).default("https://t.me/exucodex"),
  normalApiEndpoint: varchar("normalApiEndpoint", { length: 500 }).default("https://visit-53-48kz.onrender.com"),
  vipApiEndpoint: varchar("vipApiEndpoint", { length: 500 }),
  apiEnabled: boolean("apiEnabled").default(true).notNull(),
  freeVisitsPerUserDaily: int("freeVisitsPerUserDaily").default(3).notNull(),
  freeVisitsTotalDaily: int("freeVisitsTotalDaily").default(100).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

// Payment methods
export const paymentMethods = mysqlTable("payment_methods", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  type: mysqlEnum("type", ["bank", "wallet", "crypto"]).notNull(),
  accountNumber: varchar("accountNumber", { length: 100 }),
  accountName: varchar("accountName", { length: 100 }),
  instructions: text("instructions"),
  enabled: boolean("enabled").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Free visits
export const freeVisits = mysqlTable("free_visits", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  userType: mysqlEnum("userType", ["oauth", "local"]).notNull(),
  guildId: varchar("guildId", { length: 100 }).notNull(),
  region: mysqlEnum("region", ["bd", "in"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type LocalUser = typeof localUsers.$inferSelect;
export type InsertLocalUser = typeof localUsers.$inferInsert;
export type Package = typeof packages.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type CreditCoupon = typeof creditCoupons.$inferSelect;
export type DiscountCoupon = typeof discountCoupons.$inferSelect;
export type Banner = typeof banners.$inferSelect;
export type Setting = typeof settings.$inferSelect;
export type PaymentMethod = typeof paymentMethods.$inferSelect;
export type FreeVisit = typeof freeVisits.$inferSelect;
