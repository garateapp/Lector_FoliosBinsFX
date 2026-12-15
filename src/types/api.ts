export interface DeductionRequest {
  processNumber: string;
  barcode: string;
}

export interface DeductionData {
  processNumber: string;
  barcode: string;
  folioName: string;
  previousQuantity: number;
  deductedQuantity: number;
  remainingQuantity: number;
  timestamp: string;
}

export interface DeductionResponse {
  success: boolean;
  message: string;
  data?: DeductionData;
  error?: {
    code: string;
    details: string;
  };
}

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export interface ScanHistoryItem {
  id: string;
  barcode: string;
  processNumber: string;
  timestamp: string;
  syncStatus: SyncStatus;
  response: DeductionResponse;
}

export interface QueuedRequest {
  id: string;
  request: DeductionRequest;
  timestamp: string;
  syncStatus: SyncStatus;
  retryCount: number;
  response?: DeductionResponse;
  errorMessage?: string;
}

export interface IDeductionService {
  deductFolio(request: DeductionRequest): Promise<DeductionResponse>;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: User;
  message?: string;
}
