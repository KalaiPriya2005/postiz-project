import { Mastra } from '@mastra/core/mastra';
import { ConsoleLogger } from '@mastra/core/logger';
import { pStore } from '@gitroom/nestjs-libraries/chat/mastra.store';
import { Injectable } from '@nestjs/common';
import { LoadToolsService } from '@gitroom/nestjs-libraries/chat/load.tools.service';

@Injectable()
export class MastraService {
  static mastra: Mastra;
  constructor(private _loadToolsService: LoadToolsService) { }
  async mastra() {
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password@localhost')) {
      return {
        getAgent: () => ({
          getTools: async () => ({}),
          getMemory: async () => ({
            query: async () => ({ messages: [] as any[] }),
            getThreadsByResourceIdPaginated: async () => ({ threads: [] as any[] }),
          }),
        }),
      } as any;
    }

    MastraService.mastra =
      MastraService.mastra ||
      new Mastra({
        storage: pStore,
        agents: {
          'aram-analytics': await this._loadToolsService.agent(),
        },
        logger: new ConsoleLogger({
          level: 'info',
        }),
      });

    return MastraService.mastra;
  }
}
