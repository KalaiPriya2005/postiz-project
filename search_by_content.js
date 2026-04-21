const { PrismaClient } = require('@prisma/client');

async function searchPosts() {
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
      where: {
        content: { contains: 'Good Morning' }
      },
      orderBy: { createdAt: 'desc' }
    });
    console.log(JSON.stringify(posts, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

searchPosts();
