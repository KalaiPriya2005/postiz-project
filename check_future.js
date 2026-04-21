const { PrismaClient } = require('@prisma/client');

async function checkFuture() {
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
      where: { state: 'QUEUE', deletedAt: null },
      orderBy: { publishDate: 'asc' }
    });
    console.log(JSON.stringify(posts, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkFuture();
