const { PrismaClient } = require('@prisma/client');

async function checkSubscription() {
  const url = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({ datasources: { db: { url } } });

  try {
    const subs = await prisma.subscription.findMany();
    console.log(`Subscriptions count: ${subs.length}`);
    console.log(JSON.stringify(subs, null, 2));
    
    // Also check organizations
    const orgs = await prisma.organization.findMany();
    console.log(`Organizations count: ${orgs.length}`);
    for (const org of orgs) {
       console.log(`Org ID: ${org.id}, Name: ${org.name}`);
    }
  } catch (e) {
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkSubscription();
