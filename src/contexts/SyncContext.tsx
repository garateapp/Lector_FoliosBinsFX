import React, { createContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { networkService } from '../services/network/networkService';
import { offlineQueueService } from '../services/queue/offlineQueueService';
import { createSyncService } from '../services/sync/syncService';
import { deductionService } from '../services/api/deductionApi';
import { QueuedRequest } from '../types/api';

interface SyncContextType {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  syncNow: () => Promise<void>;
  refreshPendingCount: () => Promise<void>;
}

export const SyncContext = createContext<SyncContextType | undefined>(undefined);

export function SyncProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const syncServiceRef = useRef(createSyncService(deductionService));

  useEffect(() => {
    const syncService = syncServiceRef.current;

    // Start network listener
    networkService.start();
    networkService.checkOnline().then(setIsOnline);

    const removeNetworkListener = networkService.addListener((online) => {
      setIsOnline(online);
    });

    // Start sync service
    const removeSyncListener = syncService.addListener((count, syncing) => {
      setPendingCount(count);
      setIsSyncing(syncing);
    });
    syncService.start();

    // Load initial pending count
    offlineQueueService.getPendingCount().then(setPendingCount);

    return () => {
      removeNetworkListener();
      removeSyncListener();
      syncService.stop();
      networkService.stop();
    };
  }, []);

  const syncNow = useCallback(async () => {
    await syncServiceRef.current.syncPending();
  }, []);

  const refreshPendingCount = useCallback(async () => {
    const count = await offlineQueueService.getPendingCount();
    setPendingCount(count);
  }, []);

  return (
    <SyncContext.Provider
      value={{ isOnline, isSyncing, pendingCount, syncNow, refreshPendingCount }}
    >
      {children}
    </SyncContext.Provider>
  );
}
