const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('./dist/apps/orchestrator/src/app.module');
const { PostsService } = require('./dist/libraries/nestjs-libraries/src/database/prisma/posts/posts.service');

async function trigger() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const postsService = app.get(PostsService);
  
  console.log('Searching for missing posts (now looking back 30 days)...');
  const posts = await postsService.searchForMissingThreeHoursPosts();
  console.log(`Found ${posts.length} missing posts.`);
  
  for (const post of posts) {
    console.log(`Starting workflow for post: ${post.id} (${post.publishDate})`);
    await postsService.startWorkflow(
      post.integration.providerIdentifier.split('-')[0].toLowerCase(),
      post.id,
      post.organizationId,
      'QUEUE'
    );
  }
  
  await app.close();
}

trigger().catch(console.error);
