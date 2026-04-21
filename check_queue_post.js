const { PrismaClient } = require('@prisma/client');

async function checkPost(id) {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url,
      },
    },
  });

  try {
    const post = await prisma.post.findUnique({
      where: { id }
    });
    console.log(JSON.stringify(post, null, 2));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPost('cmn4f1fs00000azagm5mzlr2d');
