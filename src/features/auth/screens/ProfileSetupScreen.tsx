import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { profileSetupSchema, type PhotoRef, type ProfileSetupValues } from '@/domain';
import { ProfileAvatarPicker } from '@/features/auth/components/ProfileAvatarPicker';
import { AppText, Button, FeedbackBanner, Screen, ScreenHeader, TextField } from '@/shared/components';
import { spacing } from '@/shared/theme';
import { authAttemptAllowed } from '@/shared/legal';

import { TermsConsent } from '../components/TermsConsent';
import { useSession } from '../SessionProvider';

export function ProfileSetupScreen() {
  const router = useRouter();
  const { pendingEmail, completeRegistration } = useSession();
  const [photo, setPhoto] = useState<PhotoRef | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    if (!pendingEmail) router.replace('/sign-in');
  }, [pendingEmail, router]);

  const { control, handleSubmit, formState } = useForm<ProfileSetupValues>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: { displayName: '' },
    mode: 'onTouched',
  });

  const submit = handleSubmit(async (values) => {
    setError(null);
    if (!acceptedTerms) {
      setError('É preciso concordar com os termos de uso e a política de privacidade.');
      return;
    }
    if (!authAttemptAllowed()) {
      setError('Espere um instante antes de tentar de novo.');
      return;
    }
    const result = await completeRegistration({
      displayName: values.displayName,
      photo,
    });
    if (!result.ok) setError(result.error.message);
  });

  return (
    <Screen
      keyboardAware
      header={
        <ScreenHeader
          title="Seu perfil"
          subtitle={pendingEmail ?? undefined}
          showBack={false}
        />
      }
      footer={
        <Button
          label="Entrar no app"
          onPress={submit}
          loading={formState.isSubmitting}
          loadingLabel="Salvando…"
          testID="sign-in-profile-submit"
        />
      }
    >
      <View style={styles.intro}>
        <AppText variant="body" color="textSecondary">
          Como podemos te chamar? A foto é opcional.
        </AppText>
      </View>

      <ProfileAvatarPicker value={photo} onChange={setPhoto} />

      <View style={styles.form}>
        <Controller
          control={control}
          name="displayName"
          render={({ field, fieldState }) => (
            <TextField
              label="Seu nome"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoComplete="name"
              textContentType="name"
              autoCapitalize="words"
              placeholder="Como você gostaria de ser chamado"
            />
          )}
        />

        <TermsConsent checked={acceptedTerms} onChange={setAcceptedTerms} />
        {error ? <FeedbackBanner tone="error" message={error} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: spacing.sm },
  form: { gap: spacing.xs, marginTop: spacing.lg },
});
