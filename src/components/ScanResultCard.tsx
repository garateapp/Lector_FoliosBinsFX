import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScanHistoryItem } from '../types/api';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

interface Props {
  item: ScanHistoryItem;
}

function getSyncIcon(status: ScanHistoryItem['syncStatus']): string {
  switch (status) {
    case 'synced':
      return '✅';
    case 'pending':
      return '🔄';
    case 'syncing':
      return '⏳';
    case 'failed':
      return '❌';
    default:
      return '❓';
  }
}

function getSyncLabel(status: ScanHistoryItem['syncStatus']): string {
  switch (status) {
    case 'synced':
      return STRINGS.SYNC.STATUS_SYNCED;
    case 'pending':
      return STRINGS.SYNC.STATUS_PENDING;
    case 'syncing':
      return STRINGS.SYNC.STATUS_SYNCING;
    case 'failed':
      return STRINGS.SYNC.STATUS_FAILED;
    default:
      return '';
  }
}

function getCardStyle(item: ScanHistoryItem) {
  if (item.syncStatus === 'pending' || item.syncStatus === 'syncing') {
    return styles.cardPending;
  }
  if (item.syncStatus === 'failed') {
    return styles.cardError;
  }
  // synced — use response success/error
  return item.response.success ? styles.cardSuccess : styles.cardError;
}

export function ScanResultCard({ item }: Props) {
  const { response, barcode, timestamp, syncStatus } = item;
  const time = new Date(timestamp).toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <View style={[styles.card, getCardStyle(item)]}>
      <View style={styles.header}>
        <Text style={styles.statusIcon}>{getSyncIcon(syncStatus)}</Text>
        <Text style={styles.barcode}>{barcode}</Text>
        <View style={styles.syncBadge}>
          <Text style={styles.syncBadgeText}>{getSyncLabel(syncStatus)}</Text>
        </View>
        <Text style={styles.time}>{time}</Text>
      </View>
      <Text style={styles.message}>{response.message}</Text>
      {response.data && (
        <View style={styles.details}>
          <Text style={styles.detail}>
            {STRINGS.RESULTS.FOLIO} {response.data.folioName}
          </Text>
          <Text style={styles.detail}>
            {STRINGS.RESULTS.REMAINING} {response.data.remainingQuantity}
          </Text>
        </View>
      )}
      {response.error && <Text style={styles.errorDetail}>{response.error.details}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 4,
    elevation: 1,
  },
  cardSuccess: {
    borderLeftColor: COLORS.success,
  },
  cardError: {
    borderLeftColor: COLORS.error,
  },
  cardPending: {
    borderLeftColor: COLORS.pending,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  barcode: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    fontFamily: 'monospace',
  },
  syncBadge: {
    backgroundColor: COLORS.offlineLight,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginRight: 6,
  },
  syncBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  time: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  message: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  details: {
    gap: 2,
  },
  detail: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  errorDetail: {
    fontSize: 12,
    color: COLORS.error,
  },
});
