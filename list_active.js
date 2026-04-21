const { PrismaClient } = require('@prisma/client');

async function listActive() {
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
      where: { deletedAt: null },
      orderBy: { publishDate: 'asc' },
      select: { id: true, content: true, publishDate: true, state: true }
    });
    console.log(JSON.stringify(posts, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

listActive();
