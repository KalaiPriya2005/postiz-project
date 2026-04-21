import { NestFactory } from '@nestjs/core';
import { AppModule } from './apps/orchestrator/src/app.module';
import { PostsService } from './libraries/nestjs-libraries/src/database/prisma/posts/posts.service';

async function fix() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const postsService = app.get(PostsService);
  
  const ids = [
    'cmn4f1fs00000azagm5mzlr2d',
    'cmn4fjonx0001azagwp9mki2d',
    'cmn4gvg820002azag36m5tl37'
  ];
  
  for (const id of ids) {
    const post = await (postsService as any)._postRepository.getPostById(id);
    if (!post || post.state !== 'QUEUE') {
      console.log(`Skipping ${id} state: ${post?.state}`);
      continue;
    }
    
    console.log(`Starting workflow for ${id}...`);
    await (postsService as any).startWorkflow(
      post.integration.providerIdentifier.split('-')[0].toLowerCase(),
      id,
      post.organizationId,
      'QUEUE'
    );
  }
  
  await app.close();
}

fix().catch(console.error);
