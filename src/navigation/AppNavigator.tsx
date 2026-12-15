import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useAuth } from '../hooks/useAuth';
import { useShift } from '../hooks/useShift';
import { LoginScreen } from '../screens/LoginScreen';
import { ShiftSelectScreen } from '../screens/ShiftSelectScreen';
import { ProcessEntryScreen } from '../screens/ProcessEntryScreen';
import { BarcodeScannerScreen } from '../screens/BarcodeScannerScreen';
import { ResultHistoryScreen } from '../screens/ResultHistoryScreen';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

const Stack = createNativeStackNavigator<RootStackParamList>();

function SplashScreen() {
  return (
    <View style={splashStyles.container}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}

const splashStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const { activeShift, isLoadingShift } = useShift();

  if (isLoading || (isAuthenticated && isLoadingShift)) return <SplashScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textLight,
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        ) : !activeShift ? (
          <Stack.Screen
            name="ShiftSelect"
            component={ShiftSelectScreen}
            options={{ title: STRINGS.SHIFT.OPEN_TITLE, headerBackVisible: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="ProcessEntry"
              component={ProcessEntryScreen}
              options={{ title: STRINGS.APP_NAME }}
            />
            <Stack.Screen
              name="BarcodeScanner"
              component={BarcodeScannerScreen}
              options={{ title: STRINGS.SCANNER.TITLE }}
            />
            <Stack.Screen
              name="ResultHistory"
              component={ResultHistoryScreen}
              options={{ title: STRINGS.HISTORY.TITLE }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
