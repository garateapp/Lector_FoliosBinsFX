import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useSync } from '../hooks/useSync';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

export function SyncStatusBar() {
  const { isOnline, isSyncing, pendingCount, syncNow } = useSync();

  if (isOnline && pendingCount === 0 && !isSyncing) {
    return null; // Don't show bar when everything is fine
  }

  let backgroundColor = COLORS.pendingLight;
  let textColor = COLORS.pending;
  let icon = '🔄';
  let message = '';

  if (!isOnline) {
    backgroundColor = COLORS.offlineLight;
    textColor = COLORS.offline;
    icon = '📡';
    message = STRINGS.SYNC.OFFLINE;
    if (pendingCount > 0) {
      message += ` · ${pendingCount} ${pendingCount === 1 ? STRINGS.SYNC.PENDING_ONE.replace('1 ', '') : STRINGS.SYNC.PENDING_MANY}`;
    }
  } else if (isSyncing) {
    backgroundColor = '#E3F2FD';
    textColor = COLORS.primary;
    message = STRINGS.SYNC.SYNCING;
  } else if (pendingCount > 0) {
    message =
      pendingCount === 1
        ? STRINGS.SYNC.PENDING_ONE
        : `${pendingCount} ${STRINGS.SYNC.PENDING_MANY}`;
  }

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor }]}
      onPress={isOnline && pendingCount > 0 && !isSyncing ? syncNow : undefined}
      activeOpacity={isOnline && pendingCount > 0 ? 0.7 : 1}
    >
      {isSyncing ? (
        <ActivityIndicator size="small" color={textColor} style={styles.spinner} />
      ) : (
        <Text style={styles.icon}>{icon}</Text>
      )}
      <Text style={[styles.text, { color: textColor }]}>{message}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  icon: {
    fontSize: 12,
    marginRight: 6,
  },
  spinner: {
    marginRight: 6,
  },
  text: {
    fontSize: 13,
    fontWeight: '500',
  },
});
