/**
 * Database Seed Script
 *
 * Run with: npx prisma db seed
 */

import { PrismaClient, ProviderType, ProductCategory, SessionType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Standard discounts
const VOLUME_DISCOUNTS = { "10": 5, "25": 10, "50": 15, "100": 20 };
const PERIOD_DISCOUNTS = { "QUARTERLY": 5, "SEMIANNUAL": 12, "YEARLY": 25 };

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@proxyhub.local" },
    update: {},
    create: {
      email: "admin@proxyhub.local",
      name: "Admin",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin user:", admin.email);

  // Create test user
  const userPassword = await bcrypt.hash("user123", 12);
  const testUser = await prisma.user.upsert({
    where: { email: "user@test.local" },
    update: {},
    create: {
      email: "user@test.local",
      name: "Test User",
      passwordHash: userPassword,
      role: "USER",
    },
  });
  console.log("✅ Test user:", testUser.email);

  // Create Smartproxy provider
  const smartproxy = await prisma.provider.upsert({
    where: { name: "Smartproxy" },
    update: {},
    create: {
      name: "Smartproxy",
      type: ProviderType.RESIDENTIAL,
      apiEndpoint: process.env.SMARTPROXY_API_URL || "https://api.smartproxy.org",
      apiCredentials: {
        appKey: process.env.SMARTPROXY_APP_KEY || "",
      },
      costPerUnit: 0.002, // $0.002 per MB (our cost)
      currency: "USD",
      active: true,
      priority: 10,
      healthStatus: "UNKNOWN",
    },
  });
  console.log("✅ Smartproxy provider created");

  // Delete old data (in correct order for foreign key constraints)
  await prisma.proxy.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.productProvider.deleteMany({});
  await prisma.product.deleteMany({});
  console.log("🗑️  Old data deleted (proxies, transactions, subscriptions, products)");

  // ============================================
  // RESIDENTIAL ROTATING PROXIES (per GB)
  // Coût Smartproxy: ~$2/GB | Marge cible: 35-50%
  // Prix de vente: $3.20-$4/GB selon volume
  // ============================================
  const residentialRotating = [
    {
      name: "Residential Starter",
      slug: "residential-rotating-starter",
      description: "Perfect for testing and small projects. 2GB of rotating residential traffic.",
      category: ProductCategory.BASIC,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.ROTATING,
      priceMonthly: 8, // $4/GB → Coût $4 → Marge 50%
      marginPercentage: 50,
      bandwidth: 2,
      ipCount: 1,
      protocols: ["HTTP", "HTTPS"],
      geoCountry: true,
      geoState: false,
      geoCity: false,
      concurrentLimit: 100,
      displayOrder: 1,
      highlighted: false,
    },
    {
      name: "Residential Basic",
      slug: "residential-rotating-basic",
      description: "For growing needs. 10GB of rotating residential traffic with SOCKS5 support.",
      category: ProductCategory.BASIC,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.ROTATING,
      priceMonthly: 35, // $3.50/GB → Coût $20 → Marge 43%
      marginPercentage: 43,
      bandwidth: 10,
      ipCount: 1,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: false,
      geoCity: true,
      concurrentLimit: 500,
      displayOrder: 2,
      highlighted: true, // Most popular
    },
    {
      name: "Residential Pro",
      slug: "residential-rotating-pro",
      description: "Professional grade. 25GB with full geo-targeting and API access.",
      category: ProductCategory.PROFESSIONAL,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.ROTATING,
      priceMonthly: 85, // $3.40/GB → Coût $50 → Marge 41%
      marginPercentage: 41,
      bandwidth: 25,
      ipCount: 1,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: true,
      concurrentLimit: 2000,
      displayOrder: 3,
      highlighted: false,
    },
    {
      name: "Residential Business",
      slug: "residential-rotating-business",
      description: "For businesses. 50GB with priority support and high concurrency.",
      category: ProductCategory.PROFESSIONAL,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.ROTATING,
      priceMonthly: 165, // $3.30/GB → Coût $100 → Marge 39%
      marginPercentage: 39,
      bandwidth: 50,
      ipCount: 1,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: true,
      concurrentLimit: 5000,
      displayOrder: 4,
      highlighted: false,
    },
    {
      name: "Residential Enterprise",
      slug: "residential-rotating-enterprise",
      description: "Enterprise solution. 100GB with unlimited concurrency and dedicated support.",
      category: ProductCategory.ENTERPRISE,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.ROTATING,
      priceMonthly: 320, // $3.20/GB → Coût $200 → Marge 38%
      marginPercentage: 38,
      bandwidth: 100,
      ipCount: 1,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: true,
      concurrentLimit: null, // Unlimited
      displayOrder: 5,
      highlighted: false,
    },
  ];

  // ============================================
  // RESIDENTIAL STICKY PROXIES (static IPs)
  // Prix basés sur: From $8/IP (meilleur tarif = Business)
  // ============================================
  const residentialSticky = [
    {
      name: "Static Residential Starter",
      slug: "residential-sticky-starter",
      description: "5 dedicated residential IPs with 5GB traffic included.",
      category: ProductCategory.BASIC,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.STICKY,
      priceMonthly: 50, // $10/IP
      marginPercentage: 100,
      bandwidth: 5,
      ipCount: 5,
      protocols: ["HTTP", "HTTPS"],
      geoCountry: true,
      geoState: false,
      geoCity: false,
      concurrentLimit: 100,
      displayOrder: 10,
      highlighted: false,
    },
    {
      name: "Static Residential Pro",
      slug: "residential-sticky-pro",
      description: "20 dedicated residential IPs with 20GB traffic and city targeting.",
      category: ProductCategory.PROFESSIONAL,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.STICKY,
      priceMonthly: 160, // $8/IP ← "From $8/IP"
      marginPercentage: 60,
      bandwidth: 20,
      ipCount: 20,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: true,
      concurrentLimit: 500,
      displayOrder: 11,
      highlighted: true,
    },
    {
      name: "Static Residential Business",
      slug: "residential-sticky-business",
      description: "50 dedicated residential IPs with 50GB traffic for businesses.",
      category: ProductCategory.ENTERPRISE,
      proxyType: ProviderType.RESIDENTIAL,
      sessionType: SessionType.STICKY,
      priceMonthly: 400, // $8/IP
      marginPercentage: 60,
      bandwidth: 50,
      ipCount: 50,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: true,
      concurrentLimit: 2000,
      displayOrder: 12,
      highlighted: false,
    },
  ];

  // ============================================
  // DATACENTER PROXIES (unlimited bandwidth)
  // Prix basés sur: From $5/IP (meilleur tarif = Enterprise)
  // ============================================
  const datacenter = [
    {
      name: "Datacenter Starter",
      slug: "datacenter-starter",
      description: "10 fast datacenter IPs with unlimited bandwidth.",
      category: ProductCategory.BASIC,
      proxyType: ProviderType.DATACENTER,
      sessionType: SessionType.STICKY,
      priceMonthly: 80, // $8/IP
      marginPercentage: 167,
      bandwidth: null, // Unlimited
      ipCount: 10,
      protocols: ["HTTP", "HTTPS"],
      geoCountry: true,
      geoState: false,
      geoCity: false,
      concurrentLimit: 100,
      displayOrder: 20,
      highlighted: false,
    },
    {
      name: "Datacenter Pro",
      slug: "datacenter-pro",
      description: "50 datacenter IPs with unlimited bandwidth and SOCKS5.",
      category: ProductCategory.PROFESSIONAL,
      proxyType: ProviderType.DATACENTER,
      sessionType: SessionType.STICKY,
      priceMonthly: 300, // $6/IP
      marginPercentage: 100,
      bandwidth: null,
      ipCount: 50,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: false,
      concurrentLimit: 500,
      displayOrder: 21,
      highlighted: true,
    },
    {
      name: "Datacenter Business",
      slug: "datacenter-business",
      description: "200 datacenter IPs for high-volume operations.",
      category: ProductCategory.PROFESSIONAL,
      proxyType: ProviderType.DATACENTER,
      sessionType: SessionType.STICKY,
      priceMonthly: 1000, // $5/IP ← "From $5/IP"
      marginPercentage: 67,
      bandwidth: null,
      ipCount: 200,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: true,
      concurrentLimit: 2000,
      displayOrder: 22,
      highlighted: false,
    },
    {
      name: "Datacenter Enterprise",
      slug: "datacenter-enterprise",
      description: "500 datacenter IPs with unlimited everything.",
      category: ProductCategory.ENTERPRISE,
      proxyType: ProviderType.DATACENTER,
      sessionType: SessionType.STICKY,
      priceMonthly: 2500, // $5/IP
      marginPercentage: 67,
      bandwidth: null,
      ipCount: 500,
      protocols: ["HTTP", "HTTPS", "SOCKS5"],
      geoCountry: true,
      geoState: true,
      geoCity: true,
      concurrentLimit: null,
      displayOrder: 23,
      highlighted: false,
    },
  ];

  // Create all products
  const allProducts = [...residentialRotating, ...residentialSticky, ...datacenter];

  for (const productData of allProducts) {
    const product = await prisma.product.create({
      data: {
        ...productData,
        priceYearly: Number((productData.priceMonthly * 12 * 0.75).toFixed(2)), // 25% yearly discount
        locations: ["US", "UK", "DE", "FR", "CA", "AU", "JP", "SG", "NL", "IT"],
        volumeDiscounts: VOLUME_DISCOUNTS,
        periodDiscounts: PERIOD_DISCOUNTS,
        active: true,
      },
    });

    // Link to Smartproxy provider
    await prisma.productProvider.create({
      data: {
        productId: product.id,
        providerId: smartproxy.id,
        priority: 0,
      },
    });
  }

  console.log(`✅ ${allProducts.length} products created`);

  // Summary
  console.log("\n📊 Products Summary:");
  console.log("   Residential Rotating: 5 plans ($8 - $320/mo) → $3.20-$4/GB (Marge 38-50%)");
  console.log("   Static Residential:   3 plans ($50 - $400/mo) → From $8/IP");
  console.log("   Datacenter:           4 plans ($80 - $2500/mo) → From $5/IP");

  console.log("\n🎉 Seeding complete!");
  console.log("\n📋 Test credentials:");
  console.log("   Admin: admin@proxyhub.local / admin123");
  console.log("   User:  user@test.local / user123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
