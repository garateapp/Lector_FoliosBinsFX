import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueuedRequest, DeductionRequest, DeductionResponse, SyncStatus } from '../../types/api';

const QUEUE_KEY = '@LectorFolios:offlineQueue';

class OfflineQueueService {
  private async loadQueue(): Promise<QueuedRequest[]> {
    const data = await AsyncStorage.getItem(QUEUE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private async saveQueue(queue: QueuedRequest[]): Promise<void> {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  }

  async enqueue(request: DeductionRequest, shiftId?: string): Promise<QueuedRequest> {
    const queue = await this.loadQueue();
    const item: QueuedRequest = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      request,
      timestamp: new Date().toISOString(),
      syncStatus: 'pending',
      retryCount: 0,
      shiftId,
    };
    queue.push(item);
    await this.saveQueue(queue);
    return item;
  }

  async getPending(): Promise<QueuedRequest[]> {
    const queue = await this.loadQueue();
    return queue.filter((q) => q.syncStatus === 'pending');
  }

  async getAll(): Promise<QueuedRequest[]> {
    return this.loadQueue();
  }

  async updateStatus(
    id: string,
    syncStatus: SyncStatus,
    response?: DeductionResponse,
    errorMessage?: string,
  ): Promise<void> {
    const queue = await this.loadQueue();
    const idx = queue.findIndex((q) => q.id === id);
    if (idx === -1) return;

    queue[idx].syncStatus = syncStatus;
    if (response) queue[idx].response = response;
    if (errorMessage) queue[idx].errorMessage = errorMessage;
    if (syncStatus === 'failed' || syncStatus === 'pending') {
      queue[idx].retryCount += 1;
    }

    await this.saveQueue(queue);
  }

  async remove(id: string): Promise<void> {
    const queue = await this.loadQueue();
    await this.saveQueue(queue.filter((q) => q.id !== id));
  }

  async clearSynced(): Promise<void> {
    const queue = await this.loadQueue();
    await this.saveQueue(queue.filter((q) => q.syncStatus !== 'synced'));
  }

  async clearAll(): Promise<void> {
    await AsyncStorage.removeItem(QUEUE_KEY);
  }

  async getPendingCount(): Promise<number> {
    const pending = await this.getPending();
    return pending.length;
  }
}

export const offlineQueueService = new OfflineQueueService();
