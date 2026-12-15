import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError(STRINGS.LOGIN.ERROR_EMPTY);
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const result = await login(email.trim(), password);
      if (!result.success) {
        setError(result.message);
      }
    } catch {
      setError(STRINGS.LOGIN.ERROR_NETWORK);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>📦</Text>
        </View>

        <Text style={styles.title}>{STRINGS.APP_NAME}</Text>
        <Text style={styles.subtitle}>{STRINGS.LOGIN.TITLE}</Text>

        <TextInput
          style={[styles.input, error ? styles.inputError : null]}
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (error) setError('');
          }}
          placeholder={STRINGS.LOGIN.EMAIL_PLACEHOLDER}
          placeholderTextColor={COLORS.disabled}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isLoading}
          returnKeyType="next"
        />

        <TextInput
          style={[styles.input, error ? styles.inputError : null]}
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (error) setError('');
          }}
          placeholder={STRINGS.LOGIN.PASSWORD_PLACEHOLDER}
          placeholderTextColor={COLORS.disabled}
          secureTextEntry
          editable={!isLoading}
          returnKeyType="go"
          onSubmitEditing={handleLogin}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity
          style={[
            styles.button,
            (!email.trim() || !password.trim() || isLoading) && styles.buttonDisabled,
          ]}
          onPress={handleLogin}
          disabled={!email.trim() || !password.trim() || isLoading}
          activeOpacity={0.7}
        >
          {isLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.textLight} size="small" />
              <Text style={styles.buttonText}>{STRINGS.LOGIN.LOADING}</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>{STRINGS.LOGIN.BUTTON}</Text>
          )}
        </TouchableOpacity>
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
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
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
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 12,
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
    marginTop: 8,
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
