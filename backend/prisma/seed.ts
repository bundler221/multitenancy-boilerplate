import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create tenants
  const tenantA = await prisma.tenant.upsert({
    where: { slug: 'tenantA' },
    update: {},
    create: {
      slug: 'tenantA',
      name: 'Tenant A Corporation',
      clientId: 'tenantA-app',
      configJson: {
        theme: 'blue',
        features: ['projects', 'teams', 'analytics']
      },
      isActive: true
    }
  });

  const tenantB = await prisma.tenant.upsert({
    where: { slug: 'tenantB' },
    update: {},
    create: {
      slug: 'tenantB',
      name: 'Tenant B Industries',
      clientId: 'tenantB-app',
      configJson: {
        theme: 'green',
        features: ['projects', 'teams']
      },
      isActive: true
    }
  });

  console.log('Created tenants:', { tenantA, tenantB });

  // Create sample projects
  await prisma.project.createMany({
    data: [
      {
        tenantId: tenantA.id,
        name: 'Project Alpha',
        description: 'First project for Tenant A',
        metadata: { priority: 'high' }
      },
      {
        tenantId: tenantA.id,
        name: 'Project Beta',
        description: 'Second project for Tenant A',
        metadata: { priority: 'medium' }
      },
      {
        tenantId: tenantB.id,
        name: 'Project Gamma',
        description: 'First project for Tenant B',
        metadata: { priority: 'low' }
      }
    ]
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
