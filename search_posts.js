const { PrismaClient } = require('@prisma/client');

async function checkPosts() {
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
      select: { id: true, content: true, deletedAt: true, state: true }
    });
    console.log('Total posts in 5433:', posts.length);
    const match = posts.filter(p => p.id.includes('cmnm0vwul'));
    console.log('Matching posts:', JSON.stringify(match, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPosts();
