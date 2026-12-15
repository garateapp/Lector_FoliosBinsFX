import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { AppProvider } from './src/contexts/AppContext';
import { SyncProvider } from './src/contexts/SyncContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <SyncProvider>
          <StatusBar style="light" />
          <AppNavigator />
        </SyncProvider>
      </AppProvider>
    </AuthProvider>
  );
}
