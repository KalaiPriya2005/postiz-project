const { PrismaClient } = require('@prisma/client');

async function checkPosts() {
  const url = 'postgresql://aram-analytics-user:aram-analytics-password@127.0.0.1:5432/aram-analytics-db-local';
  console.log('Checking DB:', url);
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url,
      },
    },
  });

  try {
    const posts = await prisma.post.findMany({
      orderBy: { publishDate: 'desc' },
      take: 10,
    });
    console.log('Posts count:', posts.length);
    console.log(JSON.stringify(posts, null, 2));
  } catch (e) {
    console.error('Error connecting to 5432:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPosts();
