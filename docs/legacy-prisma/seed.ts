import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES, COUPONS, PRODUCTS } from "../src/lib/catalog-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding THE_MENS_CLUB (India Men's Clothing)...");

  // 1. Admin & Demo Customer
  const adminHash = await bcrypt.hash("Admin@2026!", 10);
  await prisma.user.upsert({
    where: { email: "admin@themensclub.in" },
    update: {},
    create: {
      email: "admin@themensclub.in",
      phone: "+919999900001",
      name: "Alex Mercer",
      passwordHash: adminHash,
      role: "SUPER_ADMIN",
      tier: "BLACK_TIER",
    },
  });

  await prisma.user.upsert({
    where: { email: "rohan.mehta@example.in" },
    update: {},
    create: {
      email: "rohan.mehta@example.in",
      phone: "+919820144120",
      name: "Rohan Mehta",
      role: "CUSTOMER",
      tier: "BLACK_TIER",
      clubPoints: 2450,
    },
  });

  // 2. Categories (Men's Clothing Only)
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, groupName: c.groupName, sizeSystem: c.sizeSystem, sortOrder: i },
      create: {
        name: c.name,
        slug: c.slug,
        groupName: c.groupName,
        sizeSystem: c.sizeSystem,
        sortOrder: i,
      },
    });
    categoryMap.set(c.slug, row.id);
  }

  // 3. Collection / Drop
  const drop04 = await prisma.collection.upsert({
    where: { slug: "drop-04-obsidian-archive" },
    update: {},
    create: {
      name: "Drop 04 — Obsidian Archive",
      slug: "drop-04-obsidian-archive",
      tagline: "Architectural silhouettes & 420GSM washed cotton built for India.",
      isLive: true,
    },
  });

  const dailyUniform = await prisma.collection.upsert({
    where: { slug: "daily-uniform" },
    update: {},
    create: {
      name: "Daily Uniform",
      slug: "daily-uniform",
      tagline: "Heavyweight daily men's essentials.",
      isLive: true,
    },
  });

  // 4. Products, Media & Variants
  for (const p of PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;

    const product = await prisma.product.upsert({
      where: { masterSku: p.masterSku },
      update: {
        name: p.name,
        sellingPriceInr: p.sellingPriceInr,
        compareAtInr: p.compareAtInr,
        gstRatePercent: p.gstRatePercent,
      },
      create: {
        name: p.name,
        slug: p.slug,
        masterSku: p.masterSku,
        description: p.description,
        fit: p.fit,
        fabric: p.fabric,
        finish: p.finish,
        careInstructions: p.careInstructions,
        modelInfo: p.modelInfo,
        badge: p.badge,
        hsnCode: p.hsnCode,
        gstRatePercent: p.gstRatePercent,
        sellingPriceInr: p.sellingPriceInr,
        compareAtInr: p.compareAtInr,
        costPriceInr: p.costPriceInr,
        weightGrams: p.weightGrams,
        sizeSystem: p.sizeSystem,
        status: p.status,
        tags: p.tags,
        metaTitle: `${p.name} | THE_MENS_CLUB India`,
        metaDescription: p.description,
        categoryId,
        collectionId: p.collection.includes("Drop 04") ? drop04.id : dailyUniform.id,
      },
    });

    await prisma.productMedia.deleteMany({ where: { productId: product.id } });
    for (let i = 0; i < p.images.length; i++) {
      await prisma.productMedia.create({
        data: {
          productId: product.id,
          url: p.images[i],
          altText: `${p.name} view ${i + 1}`,
          sortOrder: i,
          isPrimary: i === 0,
        },
      });
    }

    for (const v of p.variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: { stockQty: v.stockQty },
        create: {
          productId: product.id,
          sku: v.sku,
          colorName: v.colorName,
          colorHex: v.colorHex,
          size: v.size,
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold,
        },
      });
    }
  }

  // 5. Coupons
  for (const cp of COUPONS) {
    await prisma.coupon.upsert({
      where: { code: cp.code },
      update: { isActive: cp.isActive },
      create: {
        code: cp.code,
        description: cp.label,
        type: cp.type,
        value: cp.value,
        minSpendInr: cp.minSpendInr,
        usedCount: cp.usedCount,
        isActive: cp.isActive,
      },
    });
  }

  // 6. CMS Banners
  await prisma.cmsBanner.upsert({
    where: { slot: "ANNOUNCEMENT_BAR" },
    update: {},
    create: {
      slot: "ANNOUNCEMENT_BAR",
      headline: "DROP 04: OBSIDIAN ARCHIVE LIVE // FREE EXPRESS SHIPPING OVER ₹2,499 // CODE: CLUB15",
      isLive: true,
    },
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
