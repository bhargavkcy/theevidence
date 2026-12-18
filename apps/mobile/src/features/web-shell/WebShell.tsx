/**
 * Hosts the web app inside the native shell.
 *
 * Security (ARCHITECTURE D4/D5):
 *  - Only the configured origin loads in place; other links open outside the app; anything
 *    else is refused (navigation-policy.ts).
 *  - Messages are accepted only from a page on that origin, and only after schema validation.
 *  - No token is ever injected: the page is signed in by the shared httpOnly session cookie.
 *  - No file access, no popups, no auto-playing media.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, Platform, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from 'react-native-webview';
import type {
  ShouldStartLoadRequest,
  WebViewHttpErrorEvent,
} from 'react-native-webview/lib/WebViewTypes';
import { isTrustedOrigin, parseWebToNative } from '@evidence/bridge';
import { useAppearance } from '@/theme/AppearanceProvider';
import { Body, Button, Title } from '@/ui/controls';
import { SPACE } from '@/ui/tokens';
import { decideNavigation } from './navigation-policy';
import { actionFor } from './web-actions';
import { useNativeActions } from './useNativeActions';
import { useWebShell } from './WebShellProvider';

export function WebShell({ origin, path }: { origin: string; path: string }) {
  // WebView<P> types its props as `WebViewProps & P`; the default P (undefined) collapses them to never.
  const ref = useRef<WebView<object>>(null);
  const shell = useWebShell();
  const runAction = useNativeActions();
  const { palette } = useAppearance();
  const [failed, setFailed] = useState(false);
  const canGoBack = useRef(false);

  useEffect(() => {
    shell.attach((encoded) => ref.current?.postMessage(encoded));
    return () => shell.attach(null);
  }, [shell]);

  // Android back button walks back through the page's history before leaving the app.
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return undefined;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!canGoBack.current) return false;
        ref.current?.goBack();
        return true;
      });
      return () => sub.remove();
    }, []),
  );

  const onShouldStartLoad = useCallback(
    (request: ShouldStartLoadRequest): boolean => {
      const decision = decideNavigation(request.url, origin);
      if (decision === 'openExternally') void Linking.openURL(request.url);
      return decision === 'load';
    },
    [origin],
  );

  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      if (!isTrustedOrigin(event.nativeEvent.url, origin)) return;
      const parsed = parseWebToNative(event.nativeEvent.data);
      if (parsed.ok) runAction(actionFor(parsed.message));
    },
    [origin, runAction],
  );

  const onNavigationStateChange = useCallback((nav: WebViewNavigation) => {
    canGoBack.current = nav.canGoBack;
  }, []);

  const onHttpError = useCallback((event: WebViewHttpErrorEvent) => {
    if (event.nativeEvent.statusCode >= 500) setFailed(true);
  }, []);

  const reload = useCallback(() => {
    setFailed(false);
    shell.pageLoading();
    ref.current?.reload();
  }, [shell]);

  if (failed) {
    return (
      <View style={[styles.fallback, { backgroundColor: palette.canvas }]}>
        <Title>Can’t reach your notes</Title>
        <Body muted>Nothing is lost. Check your connection and try again.</Body>
        <Button label="Try again" onPress={reload} />
      </View>
    );
  }

  return (
    <WebView
      ref={ref}
      source={{ uri: `${origin}${path}` }}
      style={{ backgroundColor: palette.canvas }}
      originWhitelist={[origin]}
      onShouldStartLoadWithRequest={onShouldStartLoad}
      onMessage={onMessage}
      onNavigationStateChange={onNavigationStateChange}
      onLoadStart={shell.pageLoading}
      onError={() => setFailed(true)}
      onHttpError={onHttpError}
      onContentProcessDidTerminate={reload}
      onRenderProcessGone={reload}
      // Session: share the cookie the native sign-in received (iOS needs this explicitly).
      sharedCookiesEnabled
      thirdPartyCookiesEnabled={false}
      // Surface hardening.
      allowFileAccess={false}
      allowFileAccessFromFileURLs={false}
      allowUniversalAccessFromFileURLs={false}
      javaScriptCanOpenWindowsAutomatically={false}
      setSupportMultipleWindows={false}
      mediaPlaybackRequiresUserAction
      // Voice notes: the page may use the mic on its own origin; iOS still asks the person first.
      allowsInlineMediaPlayback
      mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
      allowsLinkPreview={false}
      // Feel native: no rubber-band zoom, pull to refresh where supported.
      pullToRefreshEnabled
      bounces={false}
      setBuiltInZoomControls={false}
      decelerationRate="normal"
    />
  );
}

const styles = StyleSheet.create({
  fallback: { flex: 1, justifyContent: 'center', padding: SPACE.xl, gap: SPACE.md },
});
