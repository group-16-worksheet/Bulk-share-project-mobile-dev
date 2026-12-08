import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { supabase, getAuthRedirectUrl } from '../lib/supabase';

type Props = { onError: (message: string) => void };

async function continueAfterOAuth() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('We could not retrieve your BulkShare account. Please try again.');

  // This user-editable metadata flag is only for onboarding flow, never for access control.
  if (data.user.user_metadata?.bulkshare_password_set !== true) {
    router.replace('/create-password');
  } else {
    router.replace('/tabs/home');
  }
}

export default function SocialAuthButtons({ onError }: Props) {
  const [providerLoading, setProviderLoading] = useState<'google' | 'apple' | null>(null);

  const continueWith = async (provider: 'google' | 'apple') => {
    if (providerLoading) return;
    setProviderLoading(provider);
    onError('');
    try {
      const redirectTo = getAuthRedirectUrl();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
          skipBrowserRedirect: Platform.OS !== 'web',
        },
      });
      if (error) throw error;
      if (!data.url) throw new Error('The sign-in provider did not return an authorization link.');

      if (Platform.OS !== 'web') {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
        if (result.type !== 'success' || !result.url) return;
        const callbackUrl = new URL(result.url);
        const authError = callbackUrl.searchParams.get('error_description') || callbackUrl.searchParams.get('error');
        if (authError) throw new Error(authError);
        const code = callbackUrl.searchParams.get('code');
        if (!code) throw new Error('Sign-in could not be completed. Please try again.');
        const { error: sessionError } = await supabase.auth.exchangeCodeForSession(code);
        if (sessionError) throw sessionError;
        await continueAfterOAuth();
      }
      // On web, Supabase redirects the browser to /auth/callback.
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Social sign-in failed. Please try again.');
    } finally {
      setProviderLoading(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.divider}><View style={styles.line} /><Text style={styles.or}>OR CONTINUE WITH</Text><View style={styles.line} /></View>
      <View style={styles.buttons}>
        <Pressable accessibilityRole="button" disabled={!!providerLoading} onPress={() => continueWith('google')} style={styles.button}>
          {providerLoading === 'google' ? <ActivityIndicator color="#176344" /> : <><Ionicons name="logo-google" size={20} color="#4285F4" /><Text style={styles.label}>Continue with Google</Text></>}
        </Pressable>
        <Pressable accessibilityRole="button" disabled={!!providerLoading} onPress={() => continueWith('apple')} style={styles.button}>
          {providerLoading === 'apple' ? <ActivityIndicator color="#176344" /> : <><Ionicons name="logo-apple" size={22} color="#17251C" /><Text style={styles.label}>Continue with Apple</Text></>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 20 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15 },
  line: { flex: 1, height: 1, backgroundColor: '#6AA184' },
  or: { color: '#D7E6DC', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  buttons: { flexDirection: 'column', gap: 10 },
  button: { flex: 1, minHeight: 52, borderRadius: 10, backgroundColor: '#FFF9F1', borderWidth: 1, borderColor: '#E8E2D8', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  label: { color: '#24362B', fontSize: 14, fontWeight: '800' },
});
