import { Stack } from 'expo-router';

import { colors } from '@/shared/theme';

export default function SignInLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}
