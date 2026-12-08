import { useState } from 'react';
import { router } from 'expo-router';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SocialAuthButtons from '../components/SocialAuthButtons';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function Signup() {
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email.trim()) || phone.replace(/\D/g, '').length < 10 || password.length < 8 || password !== confirm || !agree) {
      setError('Please check your details, use matching passwords of at least 8 characters, and accept the terms.');
      return;
    }
    if (!supabaseConfigured) {
      setError('The app cannot reach its account service because its Supabase configuration is missing. Please contact support.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { full_name: name.trim(), phone: phone.trim() },
        },
      });
      if (signUpError) throw signUpError;
      if (!data.user) throw new Error('Supabase did not return an account. Please try again.');
      if (data.session) {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) throw signOutError;
      }
      router.replace({ pathname: '/welcomepage', params: { registered: '1' } });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'We could not create your account. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { value: name, change: setName, placeholder: 'Full name', type: 'default' as const, secure: false, caps: 'words' as const },
    { value: email, change: setEmail, placeholder: 'Email address', type: 'email-address' as const, secure: false, caps: 'none' as const },
    { value: phone, change: setPhone, placeholder: 'Phone number', type: 'phone-pad' as const, secure: false, caps: 'none' as const },
    { value: password, change: setPassword, placeholder: 'Password (at least 8 characters)', type: 'default' as const, secure: !show, caps: 'none' as const },
    { value: confirm, change: setConfirm, placeholder: 'Confirm password', type: 'default' as const, secure: !show, caps: 'none' as const },
  ];

  return (
    <View style={s.page}>
      <View style={[s.top, { paddingHorizontal: compact ? 20 : 26 }]}><Text style={s.logo}><Text style={{ color: '#168653' }}>Bulk</Text><Text style={{ color: '#F7941D' }}>Share</Text></Text></View>
      <KeyboardAvoidingView style={s.panel} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, { paddingHorizontal: compact ? 20 : 26 }]} showsVerticalScrollIndicator={false}>
          <Text style={s.title}>Create account</Text>
          <Text style={s.sub}>Let's get you started</Text>
          {fields.map((field, i) => (
            <View style={s.field} key={field.placeholder}>
              {i === 2 && <Text style={s.prefix}>+234</Text>}
              <TextInput
                value={field.value}
                onChangeText={field.change}
                placeholder={field.placeholder}
                placeholderTextColor="#B5CDBF"
                keyboardType={field.type}
                autoCapitalize={field.caps}
                autoCorrect={false}
                secureTextEntry={field.secure}
                textContentType={i === 0 ? 'name' : i === 1 ? 'emailAddress' : i === 3 ? 'newPassword' : 'none'}
                style={s.input}
                returnKeyType={i === fields.length - 1 ? 'done' : 'next'}
              />
              {i >= 3 && <Pressable onPress={() => setShow(!show)} hitSlop={10}><Ionicons name={show ? 'eye-off' : 'eye'} color="#D7E6DC" size={21} /></Pressable>}
            </View>
          ))}
          <Pressable style={s.terms} onPress={() => setAgree(!agree)}><Ionicons name={agree ? 'checkbox' : 'square-outline'} color="#F7941D" size={20} /><Text style={s.small}> I agree to the Terms & Conditions</Text></Pressable>
          {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          <Pressable style={[s.button, loading && s.buttonDisabled]} disabled={loading} onPress={submit}>
            {loading ? <><ActivityIndicator color="#fff" /><Text style={s.buttonText}>Creating your account…</Text></> : <Text style={s.buttonText}>Create account</Text>}
          </Pressable>
          <SocialAuthButtons onError={setError} />
          <View style={s.footer}><Text style={s.small}>Already have an account? </Text><Pressable onPress={() => router.replace('/welcomepage')}><Text style={s.link}>Sign in</Text></Pressable></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF2E3' },
  top: { minHeight: 112, justifyContent: 'flex-end', paddingBottom: 18 },
  logo: { fontSize: 27, fontWeight: '900' },
  panel: { flex: 1, minHeight: 0, backgroundColor: '#176344', borderTopRightRadius: 76, paddingTop: 26 },
  content: { flexGrow: 1, paddingBottom: 36 },
  title: { fontSize: 25, fontWeight: '800', color: '#fff' },
  sub: { fontSize: 14, color: '#D0E4D8', marginTop: 6, marginBottom: 20 },
  field: { minHeight: 58, borderWidth: 1, borderColor: '#6AA184', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10, marginBottom: 13 },
  prefix: { color: '#E6F1E9', fontSize: 15, fontWeight: '600' },
  input: { flex: 1, minWidth: 0, minHeight: 54, color: '#fff', fontSize: 16, paddingVertical: 10 },
  terms: { flexDirection: 'row', alignItems: 'center', minHeight: 44, marginTop: 5 },
  small: { fontSize: 13, color: '#D7E6DC' },
  button: { minHeight: 54, backgroundColor: '#F7941D', borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, marginTop: 18 },
  buttonDisabled: { opacity: 0.75 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24, minHeight: 44 },
  link: { color: '#F6A13A', fontSize: 14, fontWeight: '800' },
  error: { color: '#FFE0D9', fontSize: 13, lineHeight: 19, marginTop: 8 },
});