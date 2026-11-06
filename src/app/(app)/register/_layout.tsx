import { Stack } from 'expo-router';

import { colors } from '@/shared/theme';

export default function RegisterLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="location" />
      <Stack.Screen name="condition" />
      <Stack.Screen name="review" />
      <Stack.Screen name="matches" />
    </Stack>
  );
}
