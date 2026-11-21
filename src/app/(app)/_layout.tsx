import { Stack } from 'expo-router';

import { RegistrationDraftProvider } from '@/features/occurrences/registration/RegistrationDraftProvider';
import { PreferencesProvider } from '@/features/profile/PreferencesProvider';
import { colors } from '@/shared/theme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function AuthenticatedLayout() {
  return (
    <PreferencesProvider>
      <RegistrationDraftProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="register" />
          <Stack.Screen name="occurrence/[id]/index" />
          <Stack.Screen name="occurrence/[id]/sighting" />
          <Stack.Screen name="occurrence/[id]/created" options={{ gestureEnabled: false }} />
          <Stack.Screen name="report-abuse" />
          <Stack.Screen name="occurrences" />
          <Stack.Screen name="adoption/[id]" />
          <Stack.Screen name="campaigns" />
          <Stack.Screen name="organizations" />
          <Stack.Screen name="about" />
          <Stack.Screen name="achievements" />
        </Stack>
      </RegistrationDraftProvider>
    </PreferencesProvider>
  );
}
