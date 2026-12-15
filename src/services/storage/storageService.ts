import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScanHistoryItem, User } from '../../types/api';
import { MAX_HISTORY_ITEMS } from '../../constants/config';

const KEYS = {
  PROCESS_NUMBER: '@LectorFolios:processNumber',
  PROCESS_HISTORY: '@LectorFolios:processHistory',
  SCAN_HISTORY: '@LectorFolios:scanHistory',
  AUTH_TOKEN: '@LectorFolios:authToken',
  AUTH_USER: '@LectorFolios:authUser',
};

export const storageService = {
  async saveProcessNumber(processNumber: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.PROCESS_NUMBER, processNumber);
    const history = await this.getProcessHistory();
    const filtered = history.filter((n) => n !== processNumber);
    const updated = [processNumber, ...filtered].slice(0, 10);
    await AsyncStorage.setItem(KEYS.PROCESS_HISTORY, JSON.stringify(updated));
  },

  async getProcessNumber(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.PROCESS_NUMBER);
  },

  async getProcessHistory(): Promise<string[]> {
    const data = await AsyncStorage.getItem(KEYS.PROCESS_HISTORY);
    return data ? JSON.parse(data) : [];
  },

  async saveScanHistory(history: ScanHistoryItem[]): Promise<void> {
    const trimmed = history.slice(0, MAX_HISTORY_ITEMS);
    await AsyncStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify(trimmed));
  },

  async loadScanHistory(): Promise<ScanHistoryItem[]> {
    const data = await AsyncStorage.getItem(KEYS.SCAN_HISTORY);
    return data ? JSON.parse(data) : [];
  },

  async clearScanHistory(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.SCAN_HISTORY);
  },

  // Auth storage
  async saveAuthToken(token: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token);
  },

  async getAuthToken(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.AUTH_TOKEN);
  },

  async saveUser(user: User): Promise<void> {
    await AsyncStorage.setItem(KEYS.AUTH_USER, JSON.stringify(user));
  },

  async getUser(): Promise<User | null> {
    const data = await AsyncStorage.getItem(KEYS.AUTH_USER);
    return data ? JSON.parse(data) : null;
  },

  async clearAuth(): Promise<void> {
    await AsyncStorage.multiRemove([KEYS.AUTH_TOKEN, KEYS.AUTH_USER]);
  },
};
