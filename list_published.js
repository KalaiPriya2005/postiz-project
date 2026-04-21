const { PrismaClient } = require('@prisma/client');

async function listPublished() {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url,
      },
    },
  });

  try {
    const posts = await prisma.post.findMany({
      where: { state: 'PUBLISHED' },
      select: { id: true, content: true, releaseURL: true, releaseId: true }
    });
    console.log(JSON.stringify(posts, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

listPublished();
