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
import { storageService } from '../services/storage/storageService';
import { validateProcessNumber } from '../utils/validation';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

export function ProcessEntryScreen({ navigation }: ProcessEntryScreenProps) {
  const { processNumber: savedNumber, setProcessNumber } = useProcessNumber();
  const { logout, user } = useAuth();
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
    paddingTop: 48,
  },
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
