import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User } from '../types/api';
import { storageService } from '../services/storage/storageService';
import { loginApi } from '../services/api/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved auth on mount
  useEffect(() => {
    (async () => {
      try {
        const savedToken = await storageService.getAuthToken();
        const savedUser = await storageService.getUser();
        if (savedToken) {
          setToken(savedToken);
          setUser(savedUser);
        }
      } catch {
        // Ignore storage errors on load
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await loginApi({ email, password });

    if (response.success && response.token) {
      setToken(response.token);
      setUser(response.user || null);
      await storageService.saveAuthToken(response.token);
      if (response.user) {
        await storageService.saveUser(response.user);
      }
      return { success: true, message: response.message || 'Login exitoso' };
    }

    return { success: false, message: response.message || 'Credenciales incorrectas' };
  }, []);

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    await storageService.clearAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
