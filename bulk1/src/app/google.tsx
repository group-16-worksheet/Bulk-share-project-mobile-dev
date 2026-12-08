import { router } from 'expo-router';
import { useEffect } from 'react';
import { Alert, View } from 'react-native';
export default function GoogleSignInUnavailable(){useEffect(()=>{Alert.alert('Google sign-in unavailable','Google authentication is not connected yet.',[{text:'OK',onPress:()=>router.replace('/welcomepage')}]);},[]);return <View style={{flex:1,backgroundColor:'#FFF3E6'}}/>;}
