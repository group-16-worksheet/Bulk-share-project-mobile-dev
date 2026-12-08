import { useEffect } from 'react';
import { router } from 'expo-router';
import { ImageBackground, View, Text, Image, Pressable, StyleSheet, StatusBar } from 'react-native';
import { supabase } from '../lib/supabase';
export default function SplashScreen(){
 useEffect(()=>{let active=true;supabase.auth.getSession().then(({data})=>{if(active&&data.session)router.replace('/tabs/home');});return()=>{active=false;};},[]);
 return <ImageBackground source={require('../../assets/images/market.png')} style={s.bg} resizeMode="cover"><StatusBar barStyle="light-content"/><View style={s.shade}><Image source={require('../../assets/images/basket3.png')} style={s.basket} resizeMode="contain"/><Text style={s.logo}><Text style={s.bulk}>Bulk</Text><Text style={s.share}>Share</Text></Text><Text style={s.tag}>Foodstuff Group-Buying &amp;{ '\\n' }Sharing Platform</Text><Pressable style={s.button} onPress={()=>router.replace('/welcomepage')}><Text style={s.buttonText}>Get Started</Text></Pressable></View></ImageBackground>
}
const s=StyleSheet.create({bg:{flex:1},shade:{flex:1,backgroundColor:'rgba(0,0,0,.55)',alignItems:'center',justifyContent:'center',padding:28},basket:{width:74,height:74,marginBottom:8},logo:{fontSize:30,fontWeight:'900',marginTop:4},bulk:{color:'#14945B'},share:{color:'#F39A27'},tag:{color:'#fff',fontSize:13,textAlign:'center',lineHeight:19,marginTop:8},button:{position:'absolute',bottom:76,left:28,right:28,backgroundColor:'#F7941D',paddingVertical:15,borderRadius:30,alignItems:'center'},buttonText:{color:'#fff',fontSize:15,fontWeight:'800'}});