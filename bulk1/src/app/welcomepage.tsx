import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, StatusBar, ActivityIndicator, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SocialAuthButtons from '../components/SocialAuthButtons';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function Login() {
  const { registered } = useLocalSearchParams<{ registered?: string }>();
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || password.length < 8) {
      setError('Enter a valid email address and a password of at least 8 characters.');
      return;
    }
    if (!supabaseConfigured) {
      setError('The app connection is not configured. Please try again later.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (loginError) throw loginError;
      router.replace('/tabs/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not sign you in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return <View style={s.page}>
    <StatusBar barStyle="dark-content" />
    <View style={[s.top, { paddingHorizontal: compact ? 20 : 26 }]}><Text style={s.logo}><Text style={s.bulk}>Bulk</Text><Text style={s.share}>Share</Text></Text></View>
    <KeyboardAvoidingView style={s.panel} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.inner, { paddingHorizontal: compact ? 20 : 26 }]} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>Welcome back!</Text>
        <Text style={s.sub}>Join group buys and make your food budget go further.</Text>
        {registered === '1' && <Text style={s.notice}>Your account has been created. Log in with your email and password.</Text>}
        <View style={s.field}><Ionicons name="mail-outline" size={20} color="#C9DFD0" /><TextInput value={email} onChangeText={setEmail} placeholder="Email address" placeholderTextColor="#B5CDBF" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={s.input} /></View>
        <View style={s.field}><Ionicons name="lock-closed-outline" size={20} color="#C9DFD0" /><TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor="#B5CDBF" secureTextEntry={!show} autoCapitalize="none" style={s.input} /><Pressable onPress={() => setShow(!show)} hitSlop={10}><Ionicons name={show ? 'eye-off' : 'eye'} color="#C9DFD0" size={21} /></Pressable></View>
        <View style={s.row}><View /><Pressable onPress={() => router.push('/forgotpage')}><Text style={s.link}>Forgot password?</Text></Pressable></View>
        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        <Pressable style={[s.primary, loading && { opacity: 0.75 }]} disabled={loading} onPress={submit}>{loading ? <><ActivityIndicator color="#fff" /><Text style={s.primaryText}>Signing in…</Text></> : <Text style={s.primaryText}>Log in</Text>}</Pressable>
        <SocialAuthButtons onError={setError} />
        <View style={s.footer}><Text style={s.small}>Don't have an account? </Text><Pressable onPress={() => router.push('/signup')}><Text style={s.link}>Sign up</Text></Pressable></View>
      </ScrollView>
    </KeyboardAvoidingView>
  </View>;
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF2E3' },
  top: { minHeight: 112, justifyContent: 'flex-end', paddingBottom: 18 },
  logo: { fontSize: 27, fontWeight: '900' },
  bulk: { color: '#168653' },
  share: { color: '#F7941D' },
  panel: { flex: 1, minHeight: 0, backgroundColor: '#176344', borderTopRightRadius: 76, paddingTop: 30 },
  inner: { flexGrow: 1, paddingBottom: 38 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff' },
  sub: { fontSize: 14, color: '#D0E4D8', marginTop: 7, marginBottom: 28, lineHeight: 20 },
  field: { minHeight: 58, borderWidth: 1, borderColor: '#6AA184', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, marginBottom: 16 },
  input: { flex: 1, minWidth: 0, minHeight: 54, color: '#fff', fontSize: 16, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 },
  small: { fontSize: 13, color: '#D7E6DC' },
  link: { fontSize: 14, color: '#F6A13A', fontWeight: '800' },
  primary: { backgroundColor: '#F7941D', minHeight: 54, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, marginTop: 22 },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 28, minHeight: 44 },
  error: { color: '#FFE0D9', fontSize: 13, lineHeight: 19, marginTop: 8 },
  notice: { color: '#B9F2CE', fontSize: 13, lineHeight: 19, marginBottom: 14 },
});