import { useContext } from 'react';
import { AppContext } from '../contexts/AppContext';

export function useScanHistory() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useScanHistory must be used within AppProvider');
  return {
    history: context.scanHistory,
    addScanResult: context.addScanResult,
    updateScanStatus: context.updateScanStatus,
    clearHistory: context.clearHistory,
  };
}
