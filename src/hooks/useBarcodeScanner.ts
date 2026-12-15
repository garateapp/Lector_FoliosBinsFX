import { useState, useCallback, useRef } from 'react';
import { Vibration } from 'react-native';
import { deductionService } from '../services/api/deductionApi';
import { offlineQueueService } from '../services/queue/offlineQueueService';
import { networkService } from '../services/network/networkService';
import { ScanHistoryItem, DeductionResponse, SyncStatus } from '../types/api';
import { useScanHistory } from './useScanHistory';
import { useSync } from './useSync';
import { SCAN_COOLDOWN_MS } from '../constants/config';
import { STRINGS } from '../constants/strings';

export function useBarcodeScanner(processNumber: string) {
  const [isScanning, setIsScanning] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<DeductionResponse | null>(null);
  const [lastSyncStatus, setLastSyncStatus] = useState<SyncStatus | null>(null);
  const { addScanResult, updateScanStatus } = useScanHistory();
  const { refreshPendingCount } = useSync();
  const cooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleBarcodeScanned = useCallback(
    async (barcode: string) => {
      if (!isScanning || isLoading) return;

      setIsScanning(false);
      setIsLoading(true);
      Vibration.vibrate(100);

      // Always queue the request first (persistence)
      const queued = await offlineQueueService.enqueue({
        processNumber,
        barcode,
      });

      // Add to history immediately as pending
      const pendingResponse: DeductionResponse = {
        success: false,
        message: STRINGS.SYNC.QUEUED,
      };
      const historyItem: ScanHistoryItem = {
        id: queued.id,
        barcode,
        processNumber,
        timestamp: new Date().toISOString(),
        syncStatus: 'pending',
        response: pendingResponse,
      };
      addScanResult(historyItem);

      // If online, try to sync immediately
      if (networkService.isOnline()) {
        try {
          const response = await deductionService.deductFolio({
            processNumber,
            barcode,
          });

          // Update queue and history to synced
          await offlineQueueService.updateStatus(queued.id, 'synced', response);
          updateScanStatus(queued.id, 'synced', response);
          setLastResult(response);
          setLastSyncStatus('synced');
        } catch {
          // Failed to send — stays pending, will be retried by syncService
          setLastResult(pendingResponse);
          setLastSyncStatus('pending');
        }
      } else {
        // Offline — stays pending
        setLastResult(pendingResponse);
        setLastSyncStatus('pending');
      }

      await refreshPendingCount();
      setIsLoading(false);
      cooldownRef.current = setTimeout(() => {
        setIsScanning(true);
      }, SCAN_COOLDOWN_MS);
    },
    [isScanning, isLoading, processNumber, addScanResult, updateScanStatus, refreshPendingCount],
  );

  const resumeScanning = useCallback(() => {
    if (cooldownRef.current) clearTimeout(cooldownRef.current);
    setLastResult(null);
    setLastSyncStatus(null);
    setIsScanning(true);
  }, []);

  return {
    isScanning,
    isLoading,
    lastResult,
    lastSyncStatus,
    handleBarcodeScanned,
    resumeScanning,
  };
}
