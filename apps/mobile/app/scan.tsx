import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, FlatList, Alert } from 'react-native';
import { Camera as CameraIcon, Loader2, X, CheckCircle, History, Trash2, RefreshCw, ChevronRight } from 'lucide-react-native';
import { validatePayload } from '@/src/protocol';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SessionHistoryItem {
  url: string;
  sessionId: string;
  token?: string;
  expiresAt?: string;
  timestamp: number;
  label?: string;
}

const STORAGE_KEY = 'devgo_session_history';

export default function ScanScreen() {
  const router = useRouter();
  const [permissionStatus, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SessionHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadHistory();
    if (permissionStatus === null) {
      requestPermission();
    }
  }, [permissionStatus, requestPermission]);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setHistory(parsed.sort((a: SessionHistoryItem, b: SessionHistoryItem) => b.timestamp - a.timestamp));
      }
    } catch {}
  };

  const saveToHistory = async (item: SessionHistoryItem) => {
    try {
      const newHistory = [item, ...history.filter(h => h.url !== item.url)].slice(0, 10);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch {}
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;
    
    try {
      const payload = JSON.parse(data);
      if (!validatePayload(payload)) {
        throw new Error('Invalid QR code format');
      }
      
      const historyItem: SessionHistoryItem = {
        url: payload.url,
        sessionId: payload.sessionId,
        timestamp: Date.now(),
        label: new URL(payload.url).hostname
      };
      await saveToHistory(historyItem);
      
      setScanned(true);
      setIsScanning(false);
      
      router.push({
        pathname: '/preview',
        params: { 
          url: payload.url,
          sessionId: payload.sessionId,
          token: payload.token,
          expiresAt: payload.expiresAt,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse QR code');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleHistoryPress = (item: SessionHistoryItem) => {
    router.push({
      pathname: '/preview',
      params: { 
        url: item.url,
        sessionId: item.sessionId,
        token: item.token,
        expiresAt: item.expiresAt,
      },
    });
  };

  const handleHistoryDelete = async (sessionId: string) => {
    const newHistory = history.filter(h => h.sessionId !== sessionId);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    setHistory(newHistory);
  };

  const handleClearHistory = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  };

  if (permissionStatus?.status === 'denied') {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Camera permission is required to scan QR codes</Text>
        <TouchableOpacity 
          style={styles.button} 
          onPress={() => requestPermission()}
        >
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (permissionStatus?.status !== 'granted') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#22c55e" />
        <Text style={styles.loadingText}>Requesting camera permission...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>DevGo Mobile</Text>
        <Text style={styles.subtitle}>Scan QR code from DevGo CLI</Text>
      </View>

      <View style={styles.cameraContainer}>
        <CameraView
          style={StyleSheet.absoluteFill}
          onBarcodeScanned={handleBarCodeScanned}
        >
          <View style={styles.overlay}>
            <View style={styles.scanFrame}>
              <View style={styles.corner} />
              <View style={styles.corner} />
              <View style={styles.corner} />
              <View style={styles.corner} />
            </View>
          </View>
        </CameraView>
        
        {isScanning && (
          <View style={styles.scannerLine} />
        )}
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <X size={20} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {history.length > 0 && (
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <View style={styles.historyTitleRow}>
              <History size={20} color="#a1a1aa" />
              <Text style={styles.historyTitle}>Recent Sessions</Text>
            </View>
            <TouchableOpacity onPress={() => setShowHistory(!showHistory)}>
              <ChevronRight 
                size={20} 
                color="#a1a1aa" 
                style={{ transform: [{ rotate: showHistory ? '90deg' : '0deg' }] }}
              />
            </TouchableOpacity>
          </View>

          {showHistory && (
            <View style={styles.historyList}>
              <FlatList
                data={history}
                keyExtractor={item => item.sessionId}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.historyItem}
                    onPress={() => handleHistoryPress(item)}
                  >
                    <View style={styles.historyItemContent}>
                      <View style={styles.historyItemIcon}>
                        <RefreshCw size={18} color="#22c55e" />
                      </View>
                      <View style={styles.historyItemText}>
                        <Text style={styles.historyItemLabel}>{item.label || item.url}</Text>
                        <Text style={styles.historyItemUrl}>{item.url}</Text>
                        <Text style={styles.historyItemTime}>
                          {new Date(item.timestamp).toLocaleString()}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity 
                      style={styles.historyItemDelete}
                      onPress={(e) => {
                        e.stopPropagation();
                        Alert.alert('Delete', 'Remove from history?', [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Delete', style: 'destructive', onPress: () => handleHistoryDelete(item.sessionId) }
                        ]);
                      }}
                    >
                      <Trash2 size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                )}
              />
              {history.length > 0 && (
                <TouchableOpacity style={styles.clearHistoryButton} onPress={handleClearHistory}>
                  <Text style={styles.clearHistoryText}>Clear All History</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.hint}>Point camera at QR code in terminal</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#18181b',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fafafa',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#a1a1aa',
  },
  cameraContainer: {
    flex: 1,
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 200,
    height: 200,
    borderWidth: 2,
    borderColor: '#fff',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderWidth: 4,
    borderColor: '#22c55e',
  },
  scannerLine: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: 2,
    backgroundColor: '#22c55e',
    opacity: 0.8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#7f1d1d',
    borderRadius: 8,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 14,
  },
  historySection: {
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#27272a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3f3f46',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  historyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fafafa',
  },
  historyList: {
    maxHeight: 200,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#18181b',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3f3f46',
  },
  historyItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  historyItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyItemText: {
    flex: 1,
    minWidth: 0,
  },
  historyItemLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fafafa',
  },
  historyItemUrl: {
    fontSize: 12,
    color: '#a1a1aa',
    marginTop: 2,
  },
  historyItemTime: {
    fontSize: 11,
    color: '#71717a',
    marginTop: 2,
  },
  historyItemDelete: {
    padding: 4,
  },
  clearHistoryButton: {
    marginTop: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  clearHistoryText: {
    fontSize: 13,
    color: '#ef4444',
    fontWeight: '500',
  },
  footer: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  hint: {
    color: '#71717a',
    fontSize: 14,
  },
  button: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#22c55e',
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  loadingText: {
    marginTop: 16,
    color: '#a1a1aa',
  },
});
