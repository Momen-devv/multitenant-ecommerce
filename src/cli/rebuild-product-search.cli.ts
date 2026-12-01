import 'dotenv/config';
import { Queue } from 'bullmq';
import redisConfig from '@/core/config/redis.config';
import { JobNames, QueueNames } from '@/infrastructure/queue/queue.constants';
import { searchJobOptions } from '@/infrastructure/queue/search/search-queue.service';

async function main() {
  const { url } = redisConfig();
  if (!url) throw new Error('A Redis URL is required');

  const queue = new Queue(QueueNames.SEARCH, {
    connection: {
      url,
      connectTimeout: 5_000,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    },
  });
  try {
    await queue.waitUntilReady();
    const job = await queue.add(
      JobNames.SEARCH.REBUILD_PRODUCTS,
      {},
      searchJobOptions,
    );
    console.log(`Product search rebuild queued as job ${job.id}.`);
  } finally {
    await queue.close();
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
