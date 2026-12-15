import { LoginRequest, LoginResponse } from '../../types/api';
import { API_CONFIG } from '../../constants/config';

export async function loginApi(request: LoginRequest): Promise<LoginResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}/folio/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      // Laravel ValidationException returns { message, errors: { email: [...] } }
      const errorMessage =
        data?.errors?.email?.[0] ||
        data?.errors?.password?.[0] ||
        data?.message ||
        `Error del servidor: ${response.status}`;
      return {
        success: false,
        message: errorMessage,
      };
    }

    // Laravel Sanctum typically returns { token, user } or { success, token, user }
    // Adapt to your API's actual response shape
    if (data?.token) {
      return {
        success: true,
        token: data.token,
        user: data.user,
        message: 'Login exitoso',
      };
    }

    // If the API wraps in success/data pattern
    if (data?.success && data?.data?.token) {
      return {
        success: true,
        token: data.data.token,
        user: data.data.user,
        message: 'Login exitoso',
      };
    }

    return {
      success: false,
      message: data?.message || 'Respuesta inesperada del servidor',
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error && error.name === 'AbortError') {
      return {
        success: false,
        message: 'Tiempo de espera agotado',
      };
    }

    return {
      success: false,
      message: 'No se pudo conectar con el servidor',
    };
  }
}
