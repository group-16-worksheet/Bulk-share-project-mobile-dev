import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase, supabaseConfigured, getAuthRedirectUrl } from '../lib/supabase';

export default function CheckEmail() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const resend = async () => {
    if (loading || !email || !supabaseConfigured) return;
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: String(email),
        options: { emailRedirectTo: getAuthRedirectUrl() },
      });
      if (resendError) throw resendError;
      setMessage('A new confirmation email has been requested. Check your inbox and spam folder.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not resend the email. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.page}>
      <Text style={s.logo}><Text style={s.bulk}>Bulk</Text><Text style={s.share}>Share</Text></Text>
      <View style={s.panel}>
        <View style={s.icon}><Ionicons name="mail-open-outline" size={38} color="#F7941D" /></View>
        <Text style={s.title}>Check your email</Text>
        <Text style={s.body}>We've received your signup request. Tap the confirmation link we sent to:</Text>
        <Text style={s.email}>{email || 'your email address'}</Text>
        <Text style={s.body}>Once you confirm your email, you can sign in to BulkShare.</Text>
        {!!message && <Text accessibilityRole="alert" style={s.success}>{message}</Text>}
        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        <Pressable style={[s.button, loading && s.disabled]} disabled={loading} onPress={resend}>
          {loading ? <><ActivityIndicator color="#fff" /><Text style={s.buttonText}>Sending…</Text></> : <Text style={s.buttonText}>Resend confirmation email</Text>}
        </Pressable>
        <Pressable style={s.linkButton} onPress={() => router.replace('/welcomepage')}>
          <Text style={s.link}>Back to sign in</Text>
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
  body: { color: '#D7E6DC', fontSize: 15, lineHeight: 23, marginBottom: 12 },
  email: { color: '#fff', fontSize: 16, fontWeight: '800', marginBottom: 18 },
  button: { minHeight: 54, backgroundColor: '#F7941D', borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, marginTop: 22 },
  disabled: { opacity: 0.75 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  linkButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  link: { color: '#F6A13A', fontWeight: '800', fontSize: 14 },
  success: { color: '#B9F2CE', fontSize: 13, lineHeight: 19, marginTop: 8 },
  error: { color: '#FFE0D9', fontSize: 13, lineHeight: 19, marginTop: 8 },
});