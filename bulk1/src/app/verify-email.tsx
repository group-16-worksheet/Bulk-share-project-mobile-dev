import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function VerifyEmail() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const address = String(email || '').trim().toLowerCase();
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const verify = async () => {
    if (loading || token.length !== 6 || !address) return;
    if (!supabaseConfigured) {
      setError('The account service is not configured. Please contact support.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: address,
        token: token.trim(),
        type: 'signup',
      });
      if (verifyError) throw verifyError;
      router.replace('/tabs/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That code could not be verified. Check it and try again.');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (resending || !address || !supabaseConfigured) return;
    setResending(true);
    setMessage('');
    setError('');
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: address,
      });
      if (resendError) throw resendError;
      setMessage('A new code has been requested. Check your inbox and spam folder.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not send another code. Please try again later.');
    } finally {
      setResending(false);
    }
  };

  return (
    <View style={s.page}>
      <Text style={s.logo}><Text style={s.bulk}>Bulk</Text><Text style={s.share}>Share</Text></Text>
      <View style={s.panel}>
        <View style={s.icon}><Ionicons name="mail-open-outline" size={38} color="#F7941D" /></View>
        <Text style={s.title}>Verify your email</Text>
        <Text style={s.body}>Enter the 6-digit confirmation code sent to:</Text>
        <Text style={s.email}>{address || 'your email address'}</Text>
        <TextInput
          value={token}
          onChangeText={(value) => setToken(value.replace(/\\D/g, '').slice(0, 6))}
          placeholder="000000"
          placeholderTextColor="#9DB9A8"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={6}
          style={s.code}
          accessibilityLabel="Six-digit email confirmation code"
        />
        {!!message && <Text accessibilityRole="alert" style={s.success}>{message}</Text>}
        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        <Pressable style={[s.button, (loading || token.length !== 6) && s.disabled]} disabled={loading || token.length !== 6} onPress={verify}>
          {loading ? <><ActivityIndicator color="#fff" /><Text style={s.buttonText}>Verifying…</Text></> : <Text style={s.buttonText}>Verify email</Text>}
        </Pressable>
        <Pressable style={s.linkButton} disabled={resending} onPress={resend}>
          {resending ? <ActivityIndicator color="#F6A13A" /> : <Text style={s.link}>Resend code</Text>}
        </Pressable>
        <Pressable style={s.linkButton} onPress={() => router.replace('/signup')}>
          <Text style={s.mutedLink}>Use a different email address</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF2E3', paddingHorizontal: 24, paddingTop: 62 },
  logo: { fontSize: 27, fontWeight: '900', marginBottom: 36 },
  bulk: { color: '#168653' },
  share: { color: '#F7941D' },
  panel: { flex: 1, backgroundColor: '#176344', borderTopRightRadius: 64, padding: 26, paddingTop: 42 },
  icon: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  title: { color: '#fff', fontSize: 26, fontWeight: '800', marginBottom: 14 },
  body: { color: '#D7E6DC', fontSize: 15, lineHeight: 23, marginBottom: 8 },
  email: { color: '#fff', fontSize: 16, fontWeight: '800', marginBottom: 20 },
  code: { minHeight: 64, borderWidth: 1, borderColor: '#8BB49B', borderRadius: 12, color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: 12, textAlign: 'center', paddingHorizontal: 12, marginBottom: 8 },
  button: { minHeight: 54, backgroundColor: '#F7941D', borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, marginTop: 22 },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  linkButton: { minHeight: 46, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  link: { color: '#F6A13A', fontWeight: '800', fontSize: 14 },
  mutedLink: { color: '#D7E6DC', fontSize: 13 },
  success: { color: '#B9F2CE', fontSize: 13, lineHeight: 19, marginTop: 8 },
  error: { color: '#FFE0D9', fontSize: 13, lineHeight: 19, marginTop: 8 },
});
