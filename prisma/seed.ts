/**
 * Database Seed Script
 *
 * Run with: npx prisma db seed
 */

import { PrismaClient, ProviderType, ProductCategory } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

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
  console.log("✅ Admin user created:", admin.email);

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
  console.log("✅ Test user created:", testUser.email);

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
      costPerUnit: 0.008, // $0.008 per MB (example)
      currency: "USD",
      active: true,
      priority: 10,
      healthStatus: "UNKNOWN",
    },
  });
  console.log("✅ Smartproxy provider created");

  // Create products
  const products = [
    {
      name: "Residential Starter",
      slug: "residential-starter",
      description: "Perfect for small projects. 1GB traffic included.",
      category: ProductCategory.BASIC,
      proxyType: ProviderType.RESIDENTIAL,
      priceMonthly: 15,
      priceYearly: 144,
      marginPercentage: 30,
      bandwidth: 1, // 1GB
      ipCount: 1,
      locations: ["US", "UK", "DE", "FR"],
    },
    {
      name: "Residential Pro",
      slug: "residential-pro",
      description: "For growing businesses. 5GB traffic included.",
      category: ProductCategory.PROFESSIONAL,
      proxyType: ProviderType.RESIDENTIAL,
      priceMonthly: 55,
      priceYearly: 528,
      marginPercentage: 35,
      bandwidth: 5, // 5GB
      ipCount: 5,
      locations: ["US", "UK", "DE", "FR", "CA", "AU"],
    },
    {
      name: "Residential Business",
      slug: "residential-business",
      description: "Enterprise-grade. 20GB traffic included.",
      category: ProductCategory.ENTERPRISE,
      proxyType: ProviderType.RESIDENTIAL,
      priceMonthly: 180,
      priceYearly: 1728,
      marginPercentage: 40,
      bandwidth: 20, // 20GB
      ipCount: 10,
      locations: ["US", "UK", "DE", "FR", "CA", "AU", "JP", "SG"],
    },
    {
      name: "Datacenter Basic",
      slug: "datacenter-basic",
      description: "Fast datacenter proxies. 10 IPs.",
      category: ProductCategory.BASIC,
      proxyType: ProviderType.DATACENTER,
      priceMonthly: 25,
      priceYearly: 240,
      marginPercentage: 30,
      bandwidth: null, // unlimited
      ipCount: 10,
      locations: ["US", "DE"],
    },
    {
      name: "Datacenter Pro",
      slug: "datacenter-pro",
      description: "Dedicated datacenter IPs. 50 IPs.",
      category: ProductCategory.PROFESSIONAL,
      proxyType: ProviderType.DATACENTER,
      priceMonthly: 100,
      priceYearly: 960,
      marginPercentage: 35,
      bandwidth: null, // unlimited
      ipCount: 50,
      locations: ["US", "UK", "DE", "FR", "NL"],
    },
  ];

  for (const productData of products) {
    const product = await prisma.product.upsert({
      where: { slug: productData.slug },
      update: productData,
      create: {
        ...productData,
        active: true,
      },
    });

    // Link product to provider
    await prisma.productProvider.upsert({
      where: {
        productId_providerId: {
          productId: product.id,
          providerId: smartproxy.id,
        },
      },
      update: {},
      create: {
        productId: product.id,
        providerId: smartproxy.id,
        priority: 0,
      },
    });
  }
  console.log(`✅ ${products.length} products created and linked to Smartproxy`);

  console.log("🎉 Seeding complete!");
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
