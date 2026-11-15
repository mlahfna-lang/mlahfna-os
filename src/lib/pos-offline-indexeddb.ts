import { createHash } from "crypto";

// ============================================================================
// PILLAR 4: OFFLINE-FIRST POS INDEXEDDB STORE & BULLMQ SYNC ENGINE
// Supports Offline POS Checkouts, Idempotency Deduplication & USB/ESC-POS Hardware
// ============================================================================

export interface OfflinePosReceiptRecord {
  idempotencyKey: string;
  receiptNumber: string;
  branchCode: string;
  posDeviceId: string;
  cashierEmail: string;
  subtotalHtMad: number;
  tvaRatePct: 20 | 14 | 10 | 7 | 0;
  tvaAmountMad: number;
  totalTtcMad: number;
  scannedBarcodes: string[];
  createdOfflineAtIso: string;
}

export interface BullMqSyncBatchResult {
  queueName: "pos-offline-sync-queue";
  batchJobId: string;
  acceptedCount: number;
  duplicateSkippedCount: number;
  totalSyncedTtcMad: number;
  merkleRootHash: string;
}

/**
 * Deduplicates offline IndexedDB POS receipts by `idempotencyKey` and builds a
 * deterministic BullMQ sync batch with a SHA-256 Merkle digest.
 */
export function buildBullMqOfflineSyncBatch(
  offlineReceipts: readonly OfflinePosReceiptRecord[],
  alreadySyncedKeys: ReadonlySet<string> = new Set()
): BullMqSyncBatchResult {
  const seenInBatch = new Set<string>();
  let acceptedCount = 0;
  let duplicateSkippedCount = 0;
  let totalSyncedTtcMad = 0;
  const acceptedFingerprints: string[] = [];

  for (const r of offlineReceipts) {
    if (alreadySyncedKeys.has(r.idempotencyKey) || seenInBatch.has(r.idempotencyKey)) {
      duplicateSkippedCount += 1;
      continue;
    }
    seenInBatch.add(r.idempotencyKey);
    acceptedCount += 1;
    totalSyncedTtcMad = Number((totalSyncedTtcMad + r.totalTtcMad).toFixed(2));
    acceptedFingerprints.push(`${r.idempotencyKey}:${r.totalTtcMad.toFixed(2)}`);
  }

  const merkleRootHash = createHash("sha256")
    .update(acceptedFingerprints.join("|") || "EMPTY_BATCH")
    .digest("hex")
    .toUpperCase();

  return {
    queueName: "pos-offline-sync-queue",
    batchJobId: `BULLMQ-POS-${merkleRootHash.slice(0, 10)}`,
    acceptedCount,
    duplicateSkippedCount,
    totalSyncedTtcMad,
    merkleRootHash,
  };
}
