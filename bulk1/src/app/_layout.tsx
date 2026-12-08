import { Stack } from 'expo-router';
import { View } from 'react-native';

export default function RootLayout() {
  return (
    <View
      style={{
        flex: 1,
        width: '100%',
        alignItems: 'center',
        backgroundColor: '#EDEAE6',
      }}
    >
      <View
        style={{
          flex: 1,
          width: '100%',
          maxWidth: 430,
          backgroundColor: '#FFF3E6',
          overflow: 'hidden',
        }}
      >
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#FFF3E6' },
          }}
        />
      </View>
    </View>
  );
}
