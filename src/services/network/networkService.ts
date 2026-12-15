import NetInfo, { NetInfoState, NetInfoSubscription } from '@react-native-community/netinfo';

type NetworkListener = (isOnline: boolean) => void;

class NetworkService {
  private listeners: NetworkListener[] = [];
  private subscription: NetInfoSubscription | null = null;
  private online = true;

  start() {
    this.subscription = NetInfo.addEventListener((state: NetInfoState) => {
      const isOnline = !!(state.isConnected && state.isInternetReachable !== false);
      if (isOnline !== this.online) {
        this.online = isOnline;
        this.listeners.forEach((fn) => fn(isOnline));
      }
    });
  }

  stop() {
    this.subscription?.();
    this.subscription = null;
  }

  isOnline(): boolean {
    return this.online;
  }

  async checkOnline(): Promise<boolean> {
    const state = await NetInfo.fetch();
    this.online = !!(state.isConnected && state.isInternetReachable !== false);
    return this.online;
  }

  addListener(fn: NetworkListener): () => void {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }
}

export const networkService = new NetworkService();
