const { PrismaClient } = require('@prisma/client');
const { Connection, Client } = require('@temporalio/client');

async function fixPosts() {
  const dbUrl = 'postgresql://postgres:root@127.0.0.1:5433/aram-analytics-db-local';
  const prisma = new PrismaClient({ datasources: { db: { url: dbUrl } } });
  
  const connection = await Connection.connect({ address: 'localhost:7233' });
  const temporalClient = new Client({ connection, namespace: 'default' });

  try {
    const posts = await prisma.post.findMany({
      where: { state: 'QUEUE' },
      include: { integration: true }
    });

    console.log(`Found ${posts.length} posts in QUEUE state.`);

    for (const post of posts) {
      console.log(`Processing post ${post.id} (Integration: ${post.integration.providerIdentifier})`);
      const taskQueue = post.integration.providerIdentifier.split('-')[0].toLowerCase();
      
      try {
        await temporalClient.workflow.start('postWorkflowV101', {
          workflowId: `post_${post.id}`,
          taskQueue: 'main',
          workflowIdConflictPolicy: 'USE_EXISTING', // Don't duplicates if already running
          args: [
            {
              taskQueue: taskQueue,
              postId: post.id,
              organizationId: post.organizationId,
            },
          ],
        });
        console.log(`Started workflow post_${post.id} on queue main (with arg taskQueue:${taskQueue})`);
      } catch (err) {
        if (err.name === 'WorkflowExecutionAlreadyStartedError') {
          console.log(`Workflow post_${post.id} already started.`);
        } else {
          console.error(`Failed to start workflow for ${post.id}:`, err.message);
        }
      }
    }
  } catch (e) {
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
    await connection.close();
  }
}

fixPosts();
