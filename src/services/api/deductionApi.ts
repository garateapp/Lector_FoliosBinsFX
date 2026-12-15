import { IDeductionService } from '../../types/api';
import { USE_MOCK_API, API_CONFIG } from '../../constants/config';
import { MockApiService } from './mockApi';
import { ApiClient } from './apiClient';
import { storageService } from '../storage/storageService';

export const deductionService: IDeductionService = USE_MOCK_API
  ? new MockApiService()
  : new ApiClient(API_CONFIG, () => storageService.getAuthToken());
