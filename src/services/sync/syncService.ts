import { IDeductionService, QueuedRequest } from '../../types/api';
import { offlineQueueService } from '../queue/offlineQueueService';
import { networkService } from '../network/networkService';
import { MAX_RETRY_ATTEMPTS, SYNC_INTERVAL_MS } from '../../constants/config';

type SyncListener = (pendingCount: number, isSyncing: boolean) => void;

class SyncService {
  private service: IDeductionService;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private networkCleanup: (() => void) | null = null;
  private syncing = false;
  private listeners: SyncListener[] = [];

  constructor(service: IDeductionService) {
    this.service = service;
  }

  private notify(pendingCount: number, isSyncing: boolean) {
    this.listeners.forEach((fn) => fn(pendingCount, isSyncing));
  }

  addListener(fn: SyncListener): () => void {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  async syncPending(): Promise<void> {
    if (this.syncing) return;
    if (!networkService.isOnline()) return;

    this.syncing = true;
    const pending = await offlineQueueService.getPending();
    this.notify(pending.length, true);

    for (const item of pending) {
      if (!networkService.isOnline()) break;

      try {
        await offlineQueueService.updateStatus(item.id, 'syncing');
        const response = await this.service.deductFolio(item.request);
        await offlineQueueService.updateStatus(item.id, 'synced', response);
      } catch {
        const retryCount = item.retryCount + 1;
        const nextStatus = retryCount >= MAX_RETRY_ATTEMPTS ? 'failed' : 'pending';
        await offlineQueueService.updateStatus(
          item.id,
          nextStatus,
          undefined,
          'Error de conexión',
        );
      }
    }

    const remainingCount = await offlineQueueService.getPendingCount();
    this.syncing = false;
    this.notify(remainingCount, false);
  }

  start() {
    // Periodic sync
    this.intervalId = setInterval(() => {
      this.syncPending();
    }, SYNC_INTERVAL_MS);

    // Sync when coming back online
    this.networkCleanup = networkService.addListener((isOnline) => {
      if (isOnline) {
        this.syncPending();
      }
    });

    // Initial sync attempt
    this.syncPending();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.networkCleanup?.();
    this.networkCleanup = null;
  }

  isSyncing(): boolean {
    return this.syncing;
  }
}

// Lazy initialization — will be created by SyncProvider
let syncServiceInstance: SyncService | null = null;

export function createSyncService(service: IDeductionService): SyncService {
  syncServiceInstance = new SyncService(service);
  return syncServiceInstance;
}

export function getSyncService(): SyncService | null {
  return syncServiceInstance;
}
