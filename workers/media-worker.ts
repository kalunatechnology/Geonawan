import { Worker } from "bullmq";
import IORedis from "ioredis";
import { processMediaAsset } from "../lib/media/processor";
import type { MediaJobPayload } from "../lib/queue/media-queue";

const redisUrl = process.env.REDIS_URL?.trim();

if (!redisUrl) {
  console.error(
    "[media-worker] REDIS_URL is not set. In local mode without Redis, media jobs run automatically in-process."
  );
  process.exit(0);
}

const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

const worker = new Worker<MediaJobPayload>(
  "media-processing",
  async (job) => {
    console.log(`[media-worker] Processing job ${job.id} for media ${job.data.mediaId}`);
    const result = await processMediaAsset(job.data.mediaId, job.data.jobId);
    if (result.status === "FAILED") {
      throw new Error(result.error || "Media processing failed");
    }
    return result;
  },
  {
    connection,
    concurrency: 3,
  }
);

worker.on("completed", (job) => {
  console.log(`[media-worker] Completed job ${job.id}`);
});

worker.on("failed", (job, err) => {
  console.error(`[media-worker] Job ${job?.id} failed:`, err.message);
});

async function shutdown() {
  console.log("[media-worker] Shutting down gracefully...");
  await worker.close();
  await connection.quit();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
