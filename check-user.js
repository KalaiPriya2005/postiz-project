const { PrismaClient } = require('@prisma/client');

async function checkUser() {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url,
      },
    },
  });

  try {
    const user = await prisma.user.findFirst({
      include: {
        organizations: {
          include: {
            organization: true,
          },
        },
      },
    });
    console.log(JSON.stringify(user, null, 2));
  } catch (e) {
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
