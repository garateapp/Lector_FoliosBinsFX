import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { ResultHistoryScreenProps } from '../types/navigation';
import { useScanHistory } from '../hooks/useScanHistory';
import { useSync } from '../hooks/useSync';
import { ScanResultCard } from '../components/ScanResultCard';
import { SyncStatusBar } from '../components/SyncStatusBar';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

export function ResultHistoryScreen({ navigation }: ResultHistoryScreenProps) {
  const { history, clearHistory } = useScanHistory();
  const { pendingCount, isOnline, syncNow, isSyncing } = useSync();

  const handleClear = () => {
    Alert.alert(STRINGS.HISTORY.CLEAR, STRINGS.HISTORY.CLEAR_CONFIRM, [
      { text: STRINGS.COMMON.CANCEL, style: 'cancel' },
      {
        text: STRINGS.COMMON.OK,
        style: 'destructive',
        onPress: clearHistory,
      },
    ]);
  };

  const syncedCount = history.filter((h) => h.syncStatus === 'synced').length;
  const pendingHistoryCount = history.filter(
    (h) => h.syncStatus === 'pending' || h.syncStatus === 'syncing',
  ).length;
  const failedCount = history.filter((h) => h.syncStatus === 'failed').length;

  return (
    <View style={styles.container}>
      {/* Sync status bar */}
      <SyncStatusBar />

      {/* Summary bar */}
      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>
          {STRINGS.HISTORY.TOTAL_SCANS} {history.length}
        </Text>
        <View style={styles.summaryStats}>
          <View style={[styles.statBadge, styles.statSuccess]}>
            <Text style={styles.statText}>{syncedCount} OK</Text>
          </View>
          {pendingHistoryCount > 0 && (
            <View style={[styles.statBadge, styles.statPending]}>
              <Text style={styles.statText}>{pendingHistoryCount} 🔄</Text>
            </View>
          )}
          {failedCount > 0 && (
            <View style={[styles.statBadge, styles.statError]}>
              <Text style={styles.statText}>{failedCount} ❌</Text>
            </View>
          )}
        </View>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClear}>
            <Text style={styles.clearText}>{STRINGS.HISTORY.CLEAR}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Sync now button */}
      {pendingCount > 0 && isOnline && !isSyncing && (
        <TouchableOpacity style={styles.syncButton} onPress={syncNow}>
          <Text style={styles.syncButtonText}>{STRINGS.HISTORY.SYNC_NOW}</Text>
        </TouchableOpacity>
      )}

      {/* History list */}
      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>{STRINGS.HISTORY.EMPTY}</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ScanResultCard item={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  summaryText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
  },
  summaryStats: {
    flexDirection: 'row',
    gap: 6,
    marginRight: 12,
  },
  statBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statSuccess: {
    backgroundColor: COLORS.successLight,
  },
  statPending: {
    backgroundColor: COLORS.pendingLight,
  },
  statError: {
    backgroundColor: COLORS.errorLight,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  clearText: {
    fontSize: 14,
    color: COLORS.error,
    fontWeight: '500',
  },
  syncButton: {
    backgroundColor: COLORS.primaryLight,
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  syncButtonText: {
    color: COLORS.textLight,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  listContent: {
    padding: 12,
    gap: 8,
  },
});
