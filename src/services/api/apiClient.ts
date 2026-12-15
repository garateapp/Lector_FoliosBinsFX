import { DeductionRequest, DeductionResponse, IDeductionService } from '../../types/api';

interface ApiConfig {
  baseUrl: string;
  timeout: number;
}

export class ApiClient implements IDeductionService {
  private config: ApiConfig;
  private getToken: () => Promise<string | null>;

  constructor(config: ApiConfig, getToken: () => Promise<string | null>) {
    this.config = config;
    this.getToken = getToken;
  }

  async deductFolio(request: DeductionRequest): Promise<DeductionResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const token = await this.getToken();

      const response = await fetch(`${this.config.baseUrl}/deduct`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (data && typeof data.success !== 'undefined') {
          return data as DeductionResponse;
        }
        return {
          success: false,
          message: `Error del servidor: ${response.status}`,
          error: {
            code: 'SERVER_ERROR',
            details: `HTTP ${response.status}`,
          },
        };
      }

      return data as DeductionResponse;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        return {
          success: false,
          message: 'Tiempo de espera agotado',
          error: { code: 'TIMEOUT', details: 'La solicitud excedió el tiempo límite' },
        };
      }

      return {
        success: false,
        message: 'No se pudo conectar con el servidor',
        error: { code: 'NETWORK_ERROR', details: String(error) },
      };
    }
  }
}
