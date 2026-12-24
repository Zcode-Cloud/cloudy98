import { PrismaClient } from '@prisma/client';
import { seedCategories, seedProducts } from '../lib/data/seed';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding categories...');
  for (const c of seedCategories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: {
        id: c.id,
        slug: c.slug,
        name: c.name,
        parentId: c.parentId
      }
    });
  }

  console.log('Seeding products...');
  for (const p of seedProducts) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        brand: p.brand,
        images: p.images,
        stock: p.stock,
        sku: p.sku,
        rating: p.rating,
        categoryId: p.categoryId
      },
      create: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        brand: p.brand,
        images: p.images,
        stock: p.stock,
        sku: p.sku,
        rating: p.rating,
        categoryId: p.categoryId,
        variants: {
          create: p.variants.map((v) => ({
            id: v.id,
            color: v.color,
            size: v.size,
            stock: v.stock,
            sku: v.sku
          }))
        }
      }
    });
  }

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
