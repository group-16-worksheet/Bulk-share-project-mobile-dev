import { useState } from 'react';
import { router } from 'expo-router';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function CreatePassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The passwords do not match. Please try again.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) throw new Error('Your sign-in session has expired. Please sign in with Google or Apple again.');

      const { error: updateError } = await supabase.auth.updateUser({
        password,
        data: { bulkshare_password_set: true },
      });
      if (updateError) throw updateError;
      router.replace('/tabs/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not save your password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.logo}><Text style={s.bulk}>Bulk</Text><Text style={s.share}>Share</Text></Text>
        <View style={s.panel}>
          <Text style={s.title}>Create your BulkShare password</Text>
          <Text style={s.subtitle}>Your Google or Apple account is connected. Set a separate BulkShare password so you can also log in with your email whenever you want.</Text>
          <View style={s.field}>
            <Ionicons name="lock-closed-outline" size={20} color="#C9DFD0" />
            <TextInput value={password} onChangeText={setPassword} placeholder="Create password (8 characters minimum)" placeholderTextColor="#B5CDBF" secureTextEntry={!show} autoCapitalize="none" style={s.input} textContentType="newPassword" />
            <Pressable onPress={() => setShow(!show)} hitSlop={10}><Ionicons name={show ? 'eye-off' : 'eye'} color="#C9DFD0" size={21} /></Pressable>
          </View>
          <View style={s.field}>
            <Ionicons name="lock-closed-outline" size={20} color="#C9DFD0" />
            <TextInput value={confirm} onChangeText={setConfirm} placeholder="Confirm BulkShare password" placeholderTextColor="#B5CDBF" secureTextEntry={!show} autoCapitalize="none" style={s.input} textContentType="newPassword" />
          </View>
          {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          <Pressable style={[s.button, loading && { opacity: 0.7 }]} disabled={loading} onPress={submit}>
            {loading ? <><ActivityIndicator color="#fff" /><Text style={s.buttonText}>Saving password…</Text></> : <Text style={s.buttonText}>Save password and continue</Text>}
          </Pressable>
          <Pressable style={s.signOut} onPress={async () => { await supabase.auth.signOut(); router.replace('/welcomepage'); }}>
            <Text style={s.signOutText}>Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF2E3' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 22 },
  logo: { fontSize: 28, fontWeight: '900', marginBottom: 24 },
  bulk: { color: '#168653' },
  share: { color: '#F7941D' },
  panel: { backgroundColor: '#176344', borderRadius: 22, padding: 22 },
  title: { color: '#fff', fontSize: 25, lineHeight: 31, fontWeight: '800' },
  subtitle: { color: '#D0E4D8', fontSize: 14, lineHeight: 21, marginTop: 10, marginBottom: 24 },
  field: { minHeight: 58, borderWidth: 1, borderColor: '#6AA184', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, marginBottom: 14 },
  input: { flex: 1, minWidth: 0, minHeight: 54, color: '#fff', fontSize: 15, paddingVertical: 10 },
  error: { color: '#FFE0D9', fontSize: 13, lineHeight: 19, marginTop: 4 },
  button: { backgroundColor: '#F7941D', minHeight: 54, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, marginTop: 18 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  signOut: { alignItems: 'center', padding: 14, marginTop: 8 },
  signOutText: { color: '#D7E6DC', fontWeight: '700' },
});
