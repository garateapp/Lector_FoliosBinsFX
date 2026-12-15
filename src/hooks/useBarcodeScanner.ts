import { useState, useCallback, useRef } from 'react';
import { Vibration } from 'react-native';
import { deductionService } from '../services/api/deductionApi';
import { offlineQueueService } from '../services/queue/offlineQueueService';
import { networkService } from '../services/network/networkService';
import { ScanHistoryItem, DeductionResponse, SyncStatus, DeductionRequest } from '../types/api';
import { useScanHistory } from './useScanHistory';
import { useSync } from './useSync';
import { useShift } from './useShift';
import { SCAN_COOLDOWN_MS } from '../constants/config';
import { STRINGS } from '../constants/strings';

export function useBarcodeScanner(processNumber: string) {
  const [isScanning, setIsScanning] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<DeductionResponse | null>(null);
  const [lastSyncStatus, setLastSyncStatus] = useState<SyncStatus | null>(null);
  const { addScanResult, updateScanStatus } = useScanHistory();
  const { refreshPendingCount } = useSync();
  const { activeShift } = useShift();
  const cooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleBarcodeScanned = useCallback(
    async (barcode: string) => {
      if (!isScanning || isLoading) return;

      setIsScanning(false);
      setIsLoading(true);
      Vibration.vibrate(100);

      // turnoId esperado por el backend: 1 = Día, 2 = Noche
      const turnoId: 1 | 2 = activeShift?.type === 'night' ? 2 : 1;
      const request: DeductionRequest = { processNumber, barcode, turnoId };

      // Always queue the request first (persistence)
      const queued = await offlineQueueService.enqueue(request, activeShift?.id);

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
        shiftId: activeShift?.id,
      };
      addScanResult(historyItem);

      // If online, try to sync immediately
      if (networkService.isOnline()) {
        try {
          const response = await deductionService.deductFolio(request);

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
    [isScanning, isLoading, processNumber, activeShift?.id, addScanResult, updateScanStatus, refreshPendingCount],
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
