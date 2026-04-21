import { NestFactory } from '@nestjs/core';
import { AppModule } from './apps/orchestrator/src/app.module';
import { PostsService } from './libraries/nestjs-libraries/src/database/prisma/posts/posts.service';

async function trigger() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const postsService = app.get(PostsService);
  
  console.log('Searching for missing posts (now looking back 30 days)...');
  const posts = await (postsService as any).searchForMissingThreeHoursPosts();
  console.log(`Found ${posts.length} missing posts.`);
  
  for (const post of posts) {
    console.log(`Starting workflow for post: ${post.id} (${post.publishDate})`);
    try {
      await (postsService as any).startWorkflow(
        post.integration.providerIdentifier.split('-')[0].toLowerCase(),
        post.id,
        post.organizationId,
        'QUEUE'
      );
    } catch (err) {
      console.error(`Failed to start workflow for ${post.id}:`, err);
    }
  }
  
  await app.close();
}

trigger().catch(console.error);
