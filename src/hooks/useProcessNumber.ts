import { useContext } from 'react';
import { AppContext } from '../contexts/AppContext';

export function useProcessNumber() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useProcessNumber must be used within AppProvider');
  return {
    processNumber: context.processNumber,
    setProcessNumber: context.setProcessNumber,
  };
}
