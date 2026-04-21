import { PostgresStore } from '@mastra/pg';

let _store: PostgresStore | undefined;

export const pStore = new Proxy({} as any, {
  get(target, prop) {
    const IS_DUMMY = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password@localhost');

    if (!_store && !IS_DUMMY) {
      try {
        _store = new PostgresStore({
          connectionString: process.env.DATABASE_URL!,
        });
      } catch (err) {
        console.warn('Failed to construct PostgresStore:', (err as any)?.message || err);
      }
    }

    const value = _store ? (_store as any)[prop] : undefined;

    if (typeof value === 'function') {
      return async (...args: any[]) => {
        try {
          return await value.apply(_store, args);
        } catch (err) {
          console.warn(`PostgresStore.${String(prop)} failed:`, (err as any)?.message || err);
          // Return empty results for common methods to avoid further crashes
          if (prop === 'query' || prop === 'getThreadsByResourceIdPaginated') {
            return { messages: [], threads: [] };
          }
          return undefined;
        }
      };
    }

    if (!_store && !IS_DUMMY && prop !== 'init' && prop !== 'then' && prop !== 'constructor') {
      console.warn(`PostgresStore is not initialized. Property "${String(prop)}" might not work.`);
    }

    return value;
  },
});
