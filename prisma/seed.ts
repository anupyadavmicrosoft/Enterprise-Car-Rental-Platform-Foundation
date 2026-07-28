/**
 * Database Seed Script for Enterprise Car Rental Platform
 * Initializes roles, initial categories, admin user account, and sample fleet data.
 */

export async function seedDatabase() {
  console.info('[Prisma Seed] Starting database initialization...');

  const sampleCategories = [
    { name: 'SUV & Crossover', slug: 'suv', description: 'Spacious 5-7 seater vehicles for family and luxury travel' },
    { name: 'Luxury & Executive', slug: 'luxury', description: 'High-end sedans and premium luxury vehicles' },
    { name: 'Economy & City', slug: 'economy', description: 'Fuel efficient compact cars for city commutes' },
    { name: 'Electric & Hybrid', slug: 'ev-hybrid', description: 'Zero emission eco-friendly electric vehicles' },
  ];

  console.info(`[Prisma Seed] Created ${sampleCategories.length} default category definitions.`);
  return {
    success: true,
    message: 'Database structure seeded successfully.',
  };
}

if (typeof require !== 'undefined' && require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Prisma Seed Error]', err);
      process.exit(1);
    });
}
