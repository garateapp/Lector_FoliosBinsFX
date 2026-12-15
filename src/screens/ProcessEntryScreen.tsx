import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { ProcessEntryScreenProps } from '../types/navigation';
import { useProcessNumber } from '../hooks/useProcessNumber';
import { useAuth } from '../hooks/useAuth';
import { useShift } from '../hooks/useShift';
import { useScanHistory } from '../hooks/useScanHistory';
import { storageService } from '../services/storage/storageService';
import { validateProcessNumber } from '../utils/validation';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

export function ProcessEntryScreen({ navigation }: ProcessEntryScreenProps) {
  const { processNumber: savedNumber, setProcessNumber } = useProcessNumber();
  const { logout } = useAuth();
  const { activeShift, closeShift } = useShift();
  const { history } = useScanHistory();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [recentNumbers, setRecentNumbers] = useState<string[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>{STRINGS.LOGIN.LOGOUT}</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    if (savedNumber) setInput(savedNumber);
    storageService.getProcessHistory().then(setRecentNumbers);
  }, [savedNumber]);

  const handleLogout = () => {
    Alert.alert(STRINGS.LOGIN.LOGOUT, STRINGS.LOGIN.LOGOUT_CONFIRM, [
      { text: STRINGS.COMMON.CANCEL, style: 'cancel' },
      { text: STRINGS.COMMON.OK, onPress: () => logout() },
    ]);
  };

  const handleCloseShift = () => {
    Alert.alert(STRINGS.SHIFT.CLOSE, STRINGS.SHIFT.CLOSE_CONFIRM, [
      { text: STRINGS.COMMON.CANCEL, style: 'cancel' },
      {
        text: STRINGS.COMMON.OK,
        onPress: async () => {
          const summary = await closeShift(history);
          if (summary) {
            Alert.alert(
              STRINGS.SHIFT.SUMMARY_TITLE,
              `${summary.shift.label}\n${STRINGS.SHIFT.SUMMARY_TOTAL} ${summary.totalScans}\n${STRINGS.SHIFT.SUMMARY_SYNCED} ${summary.syncedCount}\n${STRINGS.SHIFT.SUMMARY_PENDING} ${summary.pendingCount}\n${STRINGS.SHIFT.SUMMARY_FAILED} ${summary.failedCount}\n${STRINGS.SHIFT.SUMMARY_DEDUCTED} ${summary.totalDeducted}`,
            );
          }
        },
      },
    ]);
  };

  const handleContinue = async () => {
    if (!validateProcessNumber(input)) {
      setError(STRINGS.PROCESS_ENTRY.VALIDATION_ERROR);
      return;
    }
    setError('');
    await setProcessNumber(input.trim());
    navigation.navigate('BarcodeScanner', { processNumber: input.trim() });
  };

  const handleSelectRecent = (num: string) => {
    setInput(num);
    setError('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <View style={styles.shiftCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.shiftLabel}>{STRINGS.SHIFT.CURRENT}</Text>
            <Text style={styles.shiftValue}>{activeShift?.label || STRINGS.SHIFT.NO_ACTIVE}</Text>
            {activeShift?.openedAt ? (
              <Text style={styles.shiftMeta}>
                {STRINGS.SHIFT.OPENED_AT} {new Date(activeShift.openedAt).toLocaleString('es-CL')}
              </Text>
            ) : null}
          </View>
          <TouchableOpacity style={styles.closeShiftButton} onPress={handleCloseShift}>
            <Text style={styles.closeShiftText}>{STRINGS.SHIFT.CLOSE}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.iconContainer}>
          <Text style={styles.icon}>📋</Text>
        </View>

        <Text style={styles.title}>{STRINGS.PROCESS_ENTRY.TITLE}</Text>
        <Text style={styles.subtitle}>{STRINGS.PROCESS_ENTRY.SUBTITLE}</Text>

        <TextInput
          style={[styles.input, error ? styles.inputError : null]}
          value={input}
          onChangeText={(text) => {
            setInput(text);
            if (error) setError('');
          }}
          placeholder={STRINGS.PROCESS_ENTRY.INPUT_PLACEHOLDER}
          placeholderTextColor={COLORS.disabled}
          keyboardType="default"
          autoFocus
          returnKeyType="go"
          onSubmitEditing={handleContinue}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.button, !input.trim() && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!input.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>{STRINGS.PROCESS_ENTRY.CONTINUE}</Text>
        </TouchableOpacity>

        {recentNumbers.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.recentLabel}>{STRINGS.PROCESS_ENTRY.LAST_USED}</Text>
            <View style={styles.recentList}>
              {recentNumbers.slice(0, 5).map((num) => (
                <TouchableOpacity
                  key={num}
                  style={styles.recentChip}
                  onPress={() => handleSelectRecent(num)}
                >
                  <Text style={styles.recentChipText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  shiftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    gap: 12,
  },
  shiftLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 2 },
  shiftValue: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  shiftMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  closeShiftButton: {
    backgroundColor: COLORS.warningLight,
    borderWidth: 1,
    borderColor: COLORS.warning,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  closeShiftText: { color: COLORS.warning, fontSize: 12, fontWeight: '700' },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 8,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    elevation: 2,
  },
  buttonDisabled: {
    backgroundColor: COLORS.disabled,
    elevation: 0,
  },
  buttonText: {
    color: COLORS.textLight,
    fontSize: 18,
    fontWeight: '600',
  },
  recentSection: {
    marginTop: 40,
  },
  recentLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  recentList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  recentChipText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  logoutButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  logoutText: {
    color: COLORS.textLight,
    fontSize: 14,
    fontWeight: '500',
  },
});
