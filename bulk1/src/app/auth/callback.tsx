import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function AuthCallback() {
  const { code, error_description } = useLocalSearchParams<{
    code?: string;
    error_description?: string;
  }>();
  const [message, setMessage] = useState('Completing your sign-in…');

  useEffect(() => {
    let active = true;
    (async () => {
      if (error_description) {
        setMessage(String(error_description).replace(/\\+/g, ' '));
        return;
      }
      if (!code) {
        setMessage('This sign-in link is incomplete or has expired. Please try again.');
        return;
      }
      const { error } = await supabase.auth.exchangeCodeForSession(String(code));
      if (!active) return;
      if (error) {
        setMessage(error.message);
        return;
      }
      const { data, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !data.user) {
        setMessage(userError?.message || 'We could not load your account. Please sign in again.');
        return;
      }
      if (data.user.user_metadata?.bulkshare_password_set !== true) {
        router.replace('/create-password');
      } else {
        router.replace('/tabs/home');
      }
    })().catch((err) => {
      if (active) setMessage(err instanceof Error ? err.message : 'We could not complete sign-in.');
    });
    return () => { active = false; };
  }, [code, error_description]);

  return (
    <View style={s.page}>
      <ActivityIndicator color="#176344" size="large" />
      <Text style={s.text}>{message}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF3E6', alignItems: 'center', justifyContent: 'center', padding: 25 },
  text: { fontSize: 14, color: '#526052', marginTop: 18, textAlign: 'center', lineHeight: 21 },
});
