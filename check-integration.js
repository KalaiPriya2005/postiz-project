const { PrismaClient } = require('@prisma/client');

async function checkIntegration() {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({ datasources: { db: { url } } });

  try {
    const integration = await prisma.integration.findUnique({
      where: { id: 'cmn0ah4xh0001azagaec4f5qh' },
      select: { providerIdentifier: true, name: true }
    });
    console.log(JSON.stringify(integration, null, 2));
  } catch (e) {
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkIntegration();
