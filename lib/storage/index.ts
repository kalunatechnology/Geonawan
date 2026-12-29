import { LocalStorageProvider } from "./local-provider";
import type { StorageProvider } from "./types";

const globalForStorage = globalThis as unknown as {
  mediaStorageService: StorageProvider | undefined;
};

/**
 * Centralized Storage Provider singleton.
 * Currently uses LocalStorageProvider; future S3/R2 providers can be swapped here
 * without changing Content Management or Media Management business logic.
 */
export function getMediaStorageService(): StorageProvider {
  if (!globalForStorage.mediaStorageService) {
    globalForStorage.mediaStorageService = new LocalStorageProvider();
  }
  return globalForStorage.mediaStorageService;
}

export type { StorageProvider, StoredFileMetadata } from "./types";
