import { getDb } from "../api/queries/connection";
import { packages, settings, localUsers, banners } from "./schema";
import { hashPassword } from "../api/local-auth";

async function seed() {
  const db = getDb();

  // Seed default settings
  const existingSettings = await db.query.settings.findFirst();
  if (!existingSettings) {
    await db.insert(settings).values({
      siteName: "EXU X MAFU TCP & VISIT & LIKE SERVER",
      tagline: "FASTEST DELIVERY",
      supportTelegram: "@EXUCODR",
      supportWhatsapp: "+8801346-498005",
      youtubeChannelUrl: "",
      telegramChannelUrl: "https://t.me/exucodex",
      normalApiEndpoint: "https://visit-53-48kz.onrender.com",
      vipApiEndpoint: "",
      apiEnabled: true,
      freeVisitsPerUserDaily: 3,
      freeVisitsTotalDaily: 100,
    });
    console.log("Settings seeded");
  }

  // Seed default packages
  const existingPackages = await db.query.packages.findMany();
  if (existingPackages.length === 0) {
    await db.insert(packages).values([
      {
        name: "100K VISIT",
        serviceType: "visit",
        region: "bd",
        price: 30,
        priceTaka: 30,
        features: ["Fastest Delivery", "Get in 6-10 Minutes", "100% Real Visits"],
        image: "/images/visit-100k.jpg",
        sortOrder: 1,
      },
      {
        name: "50K VISIT",
        serviceType: "visit",
        region: "bd",
        price: 20,
        priceTaka: 20,
        features: ["Fast Visit Service", "Get in 3-5 Minutes", "50,000 Profile Visits", "Safe & Secure"],
        image: "/images/visit-50k.jpg",
        sortOrder: 2,
      },
      {
        name: "FREE VISITS",
        serviceType: "visit",
        region: "bd",
        price: 0,
        priceTaka: 0,
        features: ["Limited Free Boost", "Fast Real Instant", "Daily Limit Applied", "100% Free Service"],
        image: "/images/visit-free.jpg",
        sortOrder: 3,
      },
      {
        name: "TCP HOSTING",
        serviceType: "tcp",
        connectionType: "guild",
        price: 150,
        priceTaka: 150,
        features: ["1 Bot Hosting", "24/7 Uptime", "Fully Private & Secure", "Guild Connection", "Anti-Ban Protection"],
        image: "/images/tcp-guild.jpg",
        sortOrder: 4,
      },
      {
        name: "TCP HOSTING",
        serviceType: "tcp",
        connectionType: "friend",
        price: 100,
        priceTaka: 100,
        features: ["1 Bot Hosting", "24/7 Uptime", "Fully Private & Secure", "Friend Connection", "Anti-Ban Protection"],
        image: "/images/tcp-friend.jpg",
        sortOrder: 5,
      },
    ]);
    console.log("Packages seeded");
  }

  // Seed default admin
  const existingAdmin = await db.query.localUsers.findFirst({
    where: (table, { eq }) => eq(table.email, "superadmin@exu.com"),
  });
  if (!existingAdmin) {
    const passwordHash = await hashPassword("EXU-SuperAdmin-2026!");
    await db.insert(localUsers).values({
      email: "superadmin@exu.com",
      passwordHash,
      name: "Super Admin",
      role: "admin",
      credits: 0,
    });
    console.log("Admin user seeded");
  }

  // Seed default banner
  const existingBanners = await db.query.banners.findMany();
  if (existingBanners.length === 0) {
    await db.insert(banners).values({
      title: "WEBSITE FIX",
      content: "FIX DONE",
      type: "info",
      enabled: true,
    });
    console.log("Banner seeded");
  }

  console.log("Seed completed!");
}

seed().catch(console.error);
