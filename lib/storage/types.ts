export interface StoredFileMetadata {
  storageKey: string;
  size: number;
  exists: boolean;
  checksumSha256?: string;
}

export interface StorageProvider {
  readonly providerName: string;

  saveOriginal(params: {
    mediaId: string;
    extension: string;
    buffer: Buffer;
    date?: Date;
  }): Promise<{ storageKey: string; size: number; checksumSha256: string }>;

  saveDerivative(params: {
    mediaId: string;
    version: number;
    variantName: string;
    format: string;
    buffer: Buffer;
    date?: Date;
  }): Promise<{ storageKey: string; size: number }>;

  savePrivateDocument(params: {
    mediaId: string;
    extension: string;
    buffer: Buffer;
    date?: Date;
  }): Promise<{ storageKey: string; size: number; checksumSha256: string }>;

  saveQuarantine(params: {
    filename: string;
    buffer: Buffer;
  }): Promise<{ storageKey: string }>;

  saveTemp(params: {
    filename: string;
    buffer: Buffer;
  }): Promise<{ storageKey: string; fullPath: string }>;

  readFile(storageKey: string): Promise<Buffer>;
  deleteFile(storageKey: string): Promise<boolean>;
  exists(storageKey: string): Promise<boolean>;
  getMetadata(storageKey: string): Promise<StoredFileMetadata>;
  moveFile(fromKey: string, toKey: string): Promise<void>;
  verifyChecksum(storageKey: string, expectedSha256: string): Promise<boolean>;
  getPublicUrl(params: {
    mediaId: string;
    version: number;
    variantName: string;
    format?: string;
  }): string;
  listAllStorageKeys(prefix?: string): Promise<string[]>;
}
