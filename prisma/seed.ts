import { PrismaClient } from '@prisma/client';
import { seedCategories, seedProducts } from '../lib/data/seed';

/** Localized JSON text fields are stored as Prisma Json inputs. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (v: unknown) => v as any;

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding categories...');
  for (const c of seedCategories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: json(c.name) },
      create: {
        id: c.id,
        slug: c.slug,
        name: json(c.name),
        parentId: c.parentId
      }
    });
  }

  console.log('Seeding products...');
  for (const p of seedProducts) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: json(p.name),
        description: p.description ? json(p.description) : undefined,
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
        name: json(p.name),
        description: p.description ? json(p.description) : undefined,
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
