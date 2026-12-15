import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { BarcodeScannerScreenProps } from '../types/navigation';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';
import { useScanHistory } from '../hooks/useScanHistory';
import { useShift } from '../hooks/useShift';
import { SyncStatusBar } from '../components/SyncStatusBar';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';

export function BarcodeScannerScreen({ route, navigation }: BarcodeScannerScreenProps) {
  const { processNumber } = route.params;
  const {
    isScanning,
    isLoading,
    lastResult,
    lastSyncStatus,
    handleBarcodeScanned,
    resumeScanning,
  } = useBarcodeScanner(processNumber);
  const { history } = useScanHistory();
  const { activeShift } = useShift();
  const [permission, requestPermission] = useCameraPermissions();
  const [showManual, setShowManual] = useState(false);
  const [manualCode, setManualCode] = useState('');

  const onBarcodeScanned = (result: BarcodeScanningResult) => {
    if (isScanning && !isLoading) {
      handleBarcodeScanned(result.data);
    }
  };

  const handleManualSubmit = () => {
    if (!manualCode.trim()) return;
    setShowManual(false);
    handleBarcodeScanned(manualCode.trim());
    setManualCode('');
  };

  // Determine result card style based on sync status
  const getResultCardStyle = () => {
    if (lastSyncStatus === 'pending') return styles.resultPending;
    if (lastResult?.success) return styles.resultSuccess;
    return styles.resultError;
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionIcon}>📷</Text>
        <Text style={styles.permissionTitle}>{STRINGS.PERMISSIONS.CAMERA_TITLE}</Text>
        <Text style={styles.permissionText}>{STRINGS.PERMISSIONS.CAMERA_MESSAGE}</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>{STRINGS.PERMISSIONS.GRANT}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Sync status bar */}
      <SyncStatusBar />

      {/* Process/shift header */}
      <View style={styles.processBar}>
        <View style={{ flex: 1 }}>
          <View style={styles.processRow}>
            <Text style={styles.processLabel}>{STRINGS.SCANNER.PROCESS_LABEL}</Text>
            <Text style={styles.processNumber}>{processNumber}</Text>
          </View>
          <Text style={styles.shiftText}>{activeShift?.label || STRINGS.SHIFT.NO_ACTIVE}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.changeLink}>{STRINGS.SCANNER.CHANGE_PROCESS}</Text>
        </TouchableOpacity>
      </View>

      {/* Camera */}
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: [
              'qr',
              'ean13',
              'ean8',
              'code128',
              'code39',
              'code93',
              'upc_a',
              'upc_e',
              'codabar',
              'itf14',
            ],
          }}
          onBarcodeScanned={isScanning && !isLoading ? onBarcodeScanned : undefined}
        >
          {/* Scanning overlay */}
          <View style={styles.overlay}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <Text style={styles.scanText}>
              {isLoading ? STRINGS.SCANNER.PROCESSING : STRINGS.SCANNER.SCANNING}
            </Text>
          </View>

          {/* Loading overlay */}
          {isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={COLORS.textLight} />
              <Text style={styles.loadingText}>{STRINGS.SCANNER.PROCESSING}</Text>
            </View>
          )}
        </CameraView>
      </View>

      {/* Last result */}
      {lastResult && !isLoading && (
        <View style={[styles.resultCard, getResultCardStyle()]}>
          <Text style={styles.resultMessage}>{lastResult.message}</Text>
          {lastResult.data && (
            <View style={styles.resultDetails}>
              <Text style={styles.resultDetail}>
                {STRINGS.RESULTS.FOLIO} {lastResult.data.folioName}
              </Text>
              <Text style={styles.resultDetail}>
                {STRINGS.RESULTS.DEDUCTED} {lastResult.data.deductedQuantity}
              </Text>
              <Text style={styles.resultDetail}>
                {STRINGS.RESULTS.REMAINING} {lastResult.data.remainingQuantity}
              </Text>
            </View>
          )}
          {lastResult.error && (
            <Text style={styles.resultErrorDetail}>{lastResult.error.details}</Text>
          )}
          <TouchableOpacity style={styles.scanAgainButton} onPress={resumeScanning}>
            <Text style={styles.scanAgainText}>{STRINGS.SCANNER.SCAN_AGAIN}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bottom actions */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottomAction} onPress={() => setShowManual(true)}>
          <Text style={styles.bottomActionIcon}>⌨️</Text>
          <Text style={styles.bottomActionText}>{STRINGS.SCANNER.MANUAL_ENTRY}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.bottomAction}
          onPress={() => navigation.navigate('ResultHistory')}
        >
          <Text style={styles.bottomActionIcon}>📋</Text>
          <Text style={styles.bottomActionText}>
            {STRINGS.SCANNER.VIEW_HISTORY} ({history.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Manual entry modal */}
      <Modal visible={showManual} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{STRINGS.SCANNER.MANUAL_TITLE}</Text>
            <TextInput
              style={styles.modalInput}
              value={manualCode}
              onChangeText={setManualCode}
              placeholder={STRINGS.SCANNER.MANUAL_PLACEHOLDER}
              placeholderTextColor={COLORS.disabled}
              autoFocus
              returnKeyType="send"
              onSubmitEditing={handleManualSubmit}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => {
                  setShowManual(false);
                  setManualCode('');
                }}
              >
                <Text style={styles.modalCancelText}>{STRINGS.COMMON.CANCEL}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSend, !manualCode.trim() && styles.buttonDisabled]}
                onPress={handleManualSubmit}
                disabled={!manualCode.trim()}
              >
                <Text style={styles.modalSendText}>{STRINGS.COMMON.SEND}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const CORNER_SIZE = 24;
const CORNER_WIDTH = 3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  processBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  processRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginRight: 4,
  },
  processNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  shiftText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  changeLink: {
    fontSize: 13,
    color: COLORS.primaryLight,
    textDecorationLine: 'underline',
  },
  cameraContainer: {
    flex: 0.6,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 200,
    height: 200,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: COLORS.textLight,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
  },
  scanText: {
    color: COLORS.textLight,
    fontSize: 14,
    marginTop: 20,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textLight,
    fontSize: 16,
    marginTop: 12,
  },
  resultCard: {
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  resultSuccess: {
    backgroundColor: COLORS.successLight,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },
  resultError: {
    backgroundColor: COLORS.errorLight,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  resultPending: {
    backgroundColor: COLORS.pendingLight,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.pending,
  },
  resultMessage: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  resultDetails: {
    gap: 2,
  },
  resultDetail: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  resultErrorDetail: {
    fontSize: 13,
    color: COLORS.error,
    marginTop: 4,
  },
  scanAgainButton: {
    marginTop: 12,
    alignSelf: 'flex-end',
  },
  scanAgainText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 16,
    paddingBottom: 28,
    paddingHorizontal: 16,
  },
  bottomAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  bottomActionIcon: {
    fontSize: 18,
  },
  bottomActionText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  permissionIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  permissionButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  permissionButtonText: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancel: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  modalCancelText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  modalSend: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  modalSendText: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    backgroundColor: COLORS.disabled,
  },
});
