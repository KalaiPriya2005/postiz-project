const { PrismaClient } = require('@prisma/client');

async function createSub() {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({ datasources: { db: { url } } });

  const orgId = '1df20ffb-33a4-4844-9abf-da0c8eba9763';
  
  try {
    const sub = await prisma.subscription.create({
      data: {
        organizationId: orgId,
        subscriptionTier: 'ULTIMATE',
        period: 'YEARLY',
        totalChannels: 100,
        isLifetime: true,
      }
    });
    console.log('Created dummy subscription:', sub.id);
  } catch (e) {
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
  }
}

createSub();
