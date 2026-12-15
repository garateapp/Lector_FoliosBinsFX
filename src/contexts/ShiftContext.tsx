import React, { createContext, useCallback, useEffect, useState, ReactNode } from 'react';
import { Shift, ShiftSummary, ShiftType, ScanHistoryItem } from '../types/api';
import { storageService } from '../services/storage/storageService';

interface ShiftContextType {
  activeShift: Shift | null;
  isLoadingShift: boolean;
  openShift: (type: ShiftType, operator?: { name?: string; email?: string }) => Promise<void>;
  closeShift: (scanHistory: ScanHistoryItem[]) => Promise<ShiftSummary | null>;
}

export const ShiftContext = createContext<ShiftContextType | undefined>(undefined);

function buildShift(type: ShiftType, operator?: { name?: string; email?: string }): Shift {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const label = type === 'day' ? `Turno Día (1) ${hh}:${mm}` : `Turno Noche (2) ${hh}:${mm}`;
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    label,
    openedAt: now.toISOString(),
    operatorName: operator?.name,
    operatorEmail: operator?.email,
  };
}

function summarizeShift(shift: Shift, scanHistory: ScanHistoryItem[]): ShiftSummary {
  const items = scanHistory.filter((s) => s.shiftId === shift.id);
  const synced = items.filter((s) => s.syncStatus === 'synced');
  const pending = items.filter((s) => s.syncStatus === 'pending' || s.syncStatus === 'syncing');
  const failed = items.filter((s) => s.syncStatus === 'failed');
  const totalDeducted = synced.reduce((acc, s) => acc + (s.response.data?.deductedQuantity ?? 0), 0);
  return {
    shift,
    totalScans: items.length,
    syncedCount: synced.length,
    pendingCount: pending.length,
    failedCount: failed.length,
    totalDeducted,
    items,
  };
}

export function ShiftProvider({ children }: { children: ReactNode }) {
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [isLoadingShift, setIsLoadingShift] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await storageService.getActiveShift();
        setActiveShift(saved);
      } finally {
        setIsLoadingShift(false);
      }
    })();
  }, []);

  const openShift = useCallback(async (type: ShiftType, operator?: { name?: string; email?: string }) => {
    const shift = buildShift(type, operator);
    setActiveShift(shift);
    await storageService.saveActiveShift(shift);
  }, []);

  const closeShift = useCallback(async (scanHistory: ScanHistoryItem[]) => {
    if (!activeShift) return null;
    const closed: Shift = { ...activeShift, closedAt: new Date().toISOString() };
    const summary = summarizeShift(closed, scanHistory);
    const history = await storageService.getShiftHistory();
    await storageService.saveShiftHistory([closed, ...history]);
    await storageService.saveActiveShift(null);
    setActiveShift(null);
    return summary;
  }, [activeShift]);

  return (
    <ShiftContext.Provider value={{ activeShift, isLoadingShift, openShift, closeShift }}>
      {children}
    </ShiftContext.Provider>
  );
}
