import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useShift } from '../hooks/useShift';
import { useAuth } from '../hooks/useAuth';
import { ShiftType } from '../types/api';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

export function ShiftSelectScreen() {
  const { openShift } = useShift();
  const { user } = useAuth();
  const [selected, setSelected] = useState<ShiftType>('day');
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    setLoading(true);
    try {
      await openShift(selected, { name: user?.name, email: user?.email });
    } finally {
      setLoading(false);
    }
  };

  const Option = ({ type, label }: { type: ShiftType; label: string }) => {
    const active = selected === type;
    return (
      <TouchableOpacity
        style={[styles.option, active && styles.optionActive]}
        onPress={() => setSelected(type)}
        activeOpacity={0.8}
      >
        <Text style={[styles.optionText, active && styles.optionTextActive]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{STRINGS.SHIFT.OPEN_TITLE}</Text>
        <Text style={styles.subtitle}>{STRINGS.SHIFT.OPEN_SUBTITLE}</Text>
        <Text style={styles.userText}>
          {user?.name ? `${user.name} (${user.email})` : user?.email || ''}
        </Text>

        <Option type="day" label={STRINGS.SHIFT.DAY} />
        <Option type="night" label={STRINGS.SHIFT.NIGHT} />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleOpen}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.textLight} />
          ) : (
            <Text style={styles.buttonText}>{STRINGS.SHIFT.OPEN_BUTTON}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 24 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20, elevation: 2 },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.text, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 8 },
  userText: { fontSize: 13, color: COLORS.primary, textAlign: 'center', marginBottom: 20 },
  option: {
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 14,
    marginBottom: 12,
    backgroundColor: COLORS.background,
  },
  optionActive: { borderColor: COLORS.primary, backgroundColor: '#E3F2FD' },
  optionText: { fontSize: 16, color: COLORS.text, fontWeight: '500', textAlign: 'center' },
  optionTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { backgroundColor: COLORS.disabled },
  buttonText: { color: COLORS.textLight, fontSize: 16, fontWeight: '700' },
});
