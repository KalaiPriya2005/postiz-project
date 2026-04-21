const { PrismaClient } = require('@prisma/client');

async function countActive() {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url,
      },
    },
  });

  try {
    const count = await prisma.post.count({
      where: { deletedAt: null }
    });
    console.log('Active posts count:', count);
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

countActive();
