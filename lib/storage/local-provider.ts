import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import type { StorageProvider, StoredFileMetadata } from "./types";

function formatYearMonth(date: Date): { year: string; month: string } {
  const year = String(date.getUTCFullYear());
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return { year, month };
}

export class LocalStorageProvider implements StorageProvider {
  readonly providerName = "local-filesystem";
  private readonly rootDir: string;

  constructor(rootDir?: string) {
    const configured = rootDir || process.env.MEDIA_STORAGE_ROOT || "./media-storage";
    this.rootDir = path.resolve(process.cwd(), configured);
  }

  /**
   * Resolves a relative storage key safely inside rootDir, preventing path traversal.
   */
  public resolveSafePath(storageKey: string): string {
    const normalizedKey = storageKey.replace(/\\/g, "/").replace(/^\/+/, "");
    if (!normalizedKey || normalizedKey.includes("..")) {
      throw new Error(`Invalid storage key: ${storageKey}`);
    }
    const resolved = path.resolve(this.rootDir, normalizedKey);
    const rootWithSep = this.rootDir.endsWith(path.sep)
      ? this.rootDir
      : this.rootDir + path.sep;
    if (resolved !== this.rootDir && !resolved.startsWith(rootWithSep)) {
      throw new Error(`Path traversal detected for storage key: ${storageKey}`);
    }
    return resolved;
  }

  private async ensureParentDir(fullPath: string): Promise<void> {
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
  }

  private computeSha256(buffer: Buffer): string {
    return crypto.createHash("sha256").update(buffer).digest("hex");
  }

  async saveOriginal(params: {
    mediaId: string;
    extension: string;
    buffer: Buffer;
    date?: Date;
  }): Promise<{ storageKey: string; size: number; checksumSha256: string }> {
    const { year, month } = formatYearMonth(params.date ?? new Date());
    const cleanExt = params.extension.replace(/^\./, "").toLowerCase();
    const storageKey = `originals/${year}/${month}/media_${params.mediaId}.${cleanExt}`;
    const fullPath = this.resolveSafePath(storageKey);

    await this.ensureParentDir(fullPath);
    await fs.writeFile(fullPath, params.buffer);

    return {
      storageKey,
      size: params.buffer.byteLength,
      checksumSha256: this.computeSha256(params.buffer),
    };
  }

  async saveDerivative(params: {
    mediaId: string;
    version: number;
    variantName: string;
    format: string;
    buffer: Buffer;
    date?: Date;
  }): Promise<{ storageKey: string; size: number }> {
    const { year, month } = formatYearMonth(params.date ?? new Date());
    const cleanVariant = params.variantName.toLowerCase();
    const cleanFormat = params.format.replace(/^\./, "").toLowerCase();
    const storageKey = `derivatives/${year}/${month}/media_${params.mediaId}/v${params.version}/${cleanVariant}.${cleanFormat}`;
    const fullPath = this.resolveSafePath(storageKey);

    await this.ensureParentDir(fullPath);
    await fs.writeFile(fullPath, params.buffer);

    return {
      storageKey,
      size: params.buffer.byteLength,
    };
  }

  async savePrivateDocument(params: {
    mediaId: string;
    extension: string;
    buffer: Buffer;
    date?: Date;
  }): Promise<{ storageKey: string; size: number; checksumSha256: string }> {
    const { year, month } = formatYearMonth(params.date ?? new Date());
    const cleanExt = params.extension.replace(/^\./, "").toLowerCase();
    const storageKey = `documents/${year}/${month}/doc_${params.mediaId}.${cleanExt}`;
    const fullPath = this.resolveSafePath(storageKey);

    await this.ensureParentDir(fullPath);
    await fs.writeFile(fullPath, params.buffer);

    return {
      storageKey,
      size: params.buffer.byteLength,
      checksumSha256: this.computeSha256(params.buffer),
    };
  }

  async saveQuarantine(params: {
    filename: string;
    buffer: Buffer;
  }): Promise<{ storageKey: string }> {
    const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storageKey = `quarantine/${Date.now()}_${safeName}`;
    const fullPath = this.resolveSafePath(storageKey);

    await this.ensureParentDir(fullPath);
    await fs.writeFile(fullPath, params.buffer);

    return { storageKey };
  }

  async saveTemp(params: {
    filename: string;
    buffer: Buffer;
  }): Promise<{ storageKey: string; fullPath: string }> {
    const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storageKey = `temp/${Date.now()}_${safeName}`;
    const fullPath = this.resolveSafePath(storageKey);

    await this.ensureParentDir(fullPath);
    await fs.writeFile(fullPath, params.buffer);

    return { storageKey, fullPath };
  }

  async readFile(storageKey: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(storageKey);
    return fs.readFile(fullPath);
  }

  async deleteFile(storageKey: string): Promise<boolean> {
    try {
      const fullPath = this.resolveSafePath(storageKey);
      await fs.unlink(fullPath);
      return true;
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
        return false;
      }
      throw err;
    }
  }

  async exists(storageKey: string): Promise<boolean> {
    try {
      const fullPath = this.resolveSafePath(storageKey);
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  async getMetadata(storageKey: string): Promise<StoredFileMetadata> {
    try {
      const fullPath = this.resolveSafePath(storageKey);
      const stat = await fs.stat(fullPath);
      const buffer = await fs.readFile(fullPath);
      return {
        storageKey,
        size: stat.size,
        exists: true,
        checksumSha256: this.computeSha256(buffer),
      };
    } catch {
      return {
        storageKey,
        size: 0,
        exists: false,
      };
    }
  }

  async moveFile(fromKey: string, toKey: string): Promise<void> {
    const fromPath = this.resolveSafePath(fromKey);
    const toPath = this.resolveSafePath(toKey);
    await this.ensureParentDir(toPath);
    await fs.rename(fromPath, toPath);
  }

  async verifyChecksum(storageKey: string, expectedSha256: string): Promise<boolean> {
    try {
      const buffer = await this.readFile(storageKey);
      return this.computeSha256(buffer) === expectedSha256;
    } catch {
      return false;
    }
  }

  getPublicUrl(params: {
    mediaId: string;
    version: number;
    variantName: string;
    format?: string;
  }): string {
    const cleanVariant = params.variantName.toLowerCase();
    const cleanFormat = (params.format || "webp").toLowerCase();
    return `/media/${params.mediaId}/v${params.version}/${cleanVariant}.${cleanFormat}`;
  }

  async listAllStorageKeys(prefix = ""): Promise<string[]> {
    const startDir = prefix ? this.resolveSafePath(prefix) : this.rootDir;
    const results: string[] = [];

    const walk = async (dir: string): Promise<void> => {
      let entries;
      try {
        entries = await fs.readdir(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(full);
        } else if (entry.isFile()) {
          const rel = path.relative(this.rootDir, full).replace(/\\/g, "/");
          results.push(rel);
        }
      }
    };

    await walk(startDir);
    return results;
  }
}
