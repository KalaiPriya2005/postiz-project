const { PrismaClient } = require('@prisma/client');

async function checkErrors() {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({ datasources: { db: { url } } });

  try {
    const posts = await prisma.post.findMany({
      where: { state: 'ERROR' },
      orderBy: { publishDate: 'desc' },
      take: 5,
      select: { id: true, error: true, publishDate: true }
    });
    console.log(JSON.stringify(posts, null, 2));
  } catch (e) {
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkErrors();
