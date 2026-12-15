import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  ProcessEntry: undefined;
  BarcodeScanner: { processNumber: string };
  ResultHistory: undefined;
};

export type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;
export type ProcessEntryScreenProps = NativeStackScreenProps<RootStackParamList, 'ProcessEntry'>;
export type BarcodeScannerScreenProps = NativeStackScreenProps<RootStackParamList, 'BarcodeScanner'>;
export type ResultHistoryScreenProps = NativeStackScreenProps<RootStackParamList, 'ResultHistory'>;
