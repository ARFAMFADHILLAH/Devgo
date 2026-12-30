import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Platform } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { ArrowLeft, RotateCcw, X, WifiOff, CheckCircle, Loader2, Wifi, AlertCircle } from 'lucide-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';

type Params = {
  url: string;
  sessionId: string;
  token?: string;
  expiresAt?: string;
};

export default function PreviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [reconnecting, setReconnecting] = useState(false);
  
  const controlsOpacity = useSharedValue(1);
  const controlsTranslateY = useSharedValue(0);

  const hideControls = () => {
    controlsOpacity.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) });
    controlsTranslateY.value = withTiming(20, { duration: 200, easing: Easing.out(Easing.cubic) });
    setShowControls(false);
  };

  const showControlsAnim = () => {
    controlsOpacity.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) });
    controlsTranslateY.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) });
    setShowControls(true);
  };

  const animatedControlsStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
    transform: [{ translateY: controlsTranslateY.value }],
  }));

  const checkServerHealth = async (url: string): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(url, { 
        method: 'HEAD',
        signal: controller.signal 
      });
      clearTimeout(timeoutId);
      return response.ok || response.status < 500;
    } catch {
      return false;
    }
  };

  const handleReconnect = async () => {
    if (!params.url) return;
    setReconnecting(true);
    setError(null);
    
    // Try to reconnect up to 3 times
    for (let i = 0; i < 3; i++) {
      const healthy = await checkServerHealth(params.url);
      if (healthy) {
        webViewRef.current?.reload();
        setReconnecting(false);
        return;
      }
      await new Promise(r => setTimeout(r, 2000));
    }
    
    setReconnecting(false);
    setError('Server still unreachable. Check if server is running and on same network.');
  };

  const handleLoadStart = () => {
    setIsLoading(true);
    if (!reconnecting) setError(null);
  };

  const handleLoadEnd = (event: any) => {
    setIsLoading(false);
    if (!event.nativeEvent.url.startsWith('http')) return;
    
    if (event.nativeEvent.loadingError) {
      setError('Connection failed. Server may have stopped or network changed.');
    }
  };

  const handleNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'devgo-close') {
        router.back();
      }
    } catch {}
  };

  const reload = () => {
    webViewRef.current?.reload();
  };

  const goBack = () => {
    if (canGoBack) {
      webViewRef.current?.goBack();
    } else {
      router.back();
    }
  };

  const closeSession = () => {
    router.back();
  };

  if (!params.url) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No URL provided</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Back to Scanner</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{
          uri: params.url,
          headers: params.token ? { 'X-DevGo-Token': params.token } : undefined,
        }}
        style={StyleSheet.absoluteFill}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onNavigationStateChange={handleNavigationStateChange}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        mixedContentMode="always"
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingOverlay}>
            <Loader2 size={32} color="#22c55e" />
            <Text style={styles.loadingText}>
              {reconnecting ? 'Reconnecting...' : 'Loading preview...'}
            </Text>
          </View>
        )}
      />

      <Animated.View style={[styles.controlsContainer, animatedControlsStyle]}>
        <View style={styles.controlsInner}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={goBack}
            disabled={!canGoBack && !isLoading}
          >
            <ArrowLeft size={24} color={canGoBack ? '#fafafa' : '#71717a'} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.controlButton}
            onPress={reload}
            disabled={isLoading || reconnecting}
          >
            <RotateCcw size={24} color="#fafafa" />
          </TouchableOpacity>

          <View style={styles.statusIndicator}>
            {isLoading || reconnecting ? (
              <Loader2 size={16} color="#22c55e" />
            ) : error ? (
              <WifiOff size={16} color="#ef4444" />
            ) : (
              <CheckCircle size={16} color="#22c55e" />
            )}
          </View>

          <TouchableOpacity 
            style={[styles.controlButton, styles.reconnectButton]}
            onPress={handleReconnect}
            disabled={reconnecting}
          >
            {reconnecting ? (
              <Loader2 size={20} color="#fafafa" />
            ) : (
              <Wifi size={24} color="#fafafa" />
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.controlButton, styles.closeButton]}
            onPress={closeSession}
          >
            <X size={24} color="#fafafa" />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {error && (
        <View style={styles.errorBanner}>
          <AlertCircle size={18} color="#ef4444" />
          <Text style={styles.errorBannerText}>{error}</Text>
          <TouchableOpacity onPress={handleReconnect} disabled={reconnecting}>
            <Text style={styles.retryText}>
              {reconnecting ? 'Reconnecting...' : 'Reconnect'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={styles.tapArea}
        onPress={showControls ? hideControls : showControlsAnim}
        activeOpacity={1}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#18181b',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#18181b',
    zIndex: 10,
    gap: 12,
  },
  loadingText: {
    color: '#a1a1aa',
    fontSize: 16,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    paddingHorizontal: 16,
    zIndex: 20,
  },
  controlsInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(24, 24, 27, 0.9)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(228, 228, 231, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  controlButton: {
    padding: 8,
    borderRadius: 20,
  },
  closeButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  reconnectButton: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  errorBanner: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#7f1d1d',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ef4444',
    zIndex: 15,
  },
  errorBannerText: {
    color: '#fca5a5',
    fontSize: 14,
    flex: 1,
    marginHorizontal: 8,
  },
  retryText: {
    color: '#22c55e',
    fontWeight: '600',
    fontSize: 14,
  },
  tapArea: {
    ...StyleSheet.absoluteFill,
    zIndex: 19,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#22c55e',
    borderRadius: 8,
    alignSelf: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
