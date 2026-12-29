import { Queue } from "bullmq";
import IORedis from "ioredis";
import { processMediaAsset } from "@/lib/media/processor";

export interface MediaJobPayload {
  mediaId: string;
  jobId: string;
  jobType: "OPTIMIZE_IMAGE" | "REPROCESS_VARIANTS";
}

const globalForQueue = globalThis as unknown as {
  mediaQueue: Queue<MediaJobPayload> | undefined;
  redisConnection: IORedis | undefined;
};

export function getRedisConnection(): IORedis | null {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) return null;

  if (!globalForQueue.redisConnection) {
    globalForQueue.redisConnection = new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
  }
  return globalForQueue.redisConnection;
}

export function getBullMediaQueue(): Queue<MediaJobPayload> | null {
  const connection = getRedisConnection();
  if (!connection) return null;

  if (!globalForQueue.mediaQueue) {
    globalForQueue.mediaQueue = new Queue<MediaJobPayload>("media-processing", {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
        removeOnComplete: 200,
        removeOnFail: 500,
      },
    });
  }
  return globalForQueue.mediaQueue;
}

/**
 * Enqueues image optimization & WebP conversion.
 * Uses BullMQ + Redis when REDIS_URL is configured; otherwise dispatches
 * asynchronously in-process via setImmediate so HTTP upload requests do not block.
 */
export async function enqueueMediaProcessingJob(
  payload: MediaJobPayload
): Promise<{ mode: "bullmq" | "in-process"; queueJobId: string }> {
  const bullQueue = getBullMediaQueue();

  if (bullQueue) {
    const job = await bullQueue.add(payload.jobType, payload, {
      jobId: `${payload.mediaId}_${payload.jobId}`,
    });
    return { mode: "bullmq", queueJobId: String(job.id ?? payload.jobId) };
  }

  // Graceful async in-process fallback when Redis is not configured
  setImmediate(() => {
    void processMediaAsset(payload.mediaId, payload.jobId).catch((err) => {
      console.error(`[media-queue:in-process] Failed for ${payload.mediaId}:`, err);
    });
  });

  return { mode: "in-process", queueJobId: `local_${payload.jobId}` };
}
