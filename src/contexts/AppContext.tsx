import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { ScanHistoryItem, SyncStatus } from '../types/api';
import { storageService } from '../services/storage/storageService';
import { MAX_HISTORY_ITEMS } from '../constants/config';

interface AppContextType {
  processNumber: string | null;
  setProcessNumber: (value: string) => Promise<void>;
  scanHistory: ScanHistoryItem[];
  addScanResult: (item: ScanHistoryItem) => void;
  updateScanStatus: (id: string, syncStatus: SyncStatus, response?: ScanHistoryItem['response']) => void;
  clearHistory: () => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [processNumber, setProcessNumberState] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);

  useEffect(() => {
    storageService.getProcessNumber().then((saved) => {
      if (saved) setProcessNumberState(saved);
    });
    storageService.loadScanHistory().then((saved) => {
      if (saved.length > 0) setScanHistory(saved);
    });
  }, []);

  // Persist history whenever it changes
  useEffect(() => {
    if (scanHistory.length > 0) {
      storageService.saveScanHistory(scanHistory);
    }
  }, [scanHistory]);

  const setProcessNumber = useCallback(async (value: string) => {
    setProcessNumberState(value);
    await storageService.saveProcessNumber(value);
  }, []);

  const addScanResult = useCallback((item: ScanHistoryItem) => {
    setScanHistory((prev) => [item, ...prev].slice(0, MAX_HISTORY_ITEMS));
  }, []);

  const updateScanStatus = useCallback(
    (id: string, syncStatus: SyncStatus, response?: ScanHistoryItem['response']) => {
      setScanHistory((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, syncStatus, ...(response ? { response } : {}) }
            : item,
        ),
      );
    },
    [],
  );

  const clearHistory = useCallback(() => {
    setScanHistory([]);
    storageService.clearScanHistory();
  }, []);

  return (
    <AppContext.Provider
      value={{
        processNumber,
        setProcessNumber,
        scanHistory,
        addScanResult,
        updateScanStatus,
        clearHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
