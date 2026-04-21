const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkPost(id) {
  const post = await prisma.post.findUnique({
    where: { id }
  });
  console.log(JSON.stringify(post, null, 2));
}

checkPost('cmnm0vwul0001azro5o6lp2jd')
  .catch(console.error)
  .finally(() => prisma.$disconnect());
