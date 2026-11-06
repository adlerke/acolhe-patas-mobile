import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { emailPasswordSchema, type EmailPasswordValues } from '@/domain';
import { AppText, Button, FeedbackBanner, Screen, ScreenHeader, TextField } from '@/shared/components';
import { spacing } from '@/shared/theme';
import { authAttemptAllowed } from '@/shared/legal';

import { TermsConsent } from '../components/TermsConsent';
import { useSession } from '../SessionProvider';

export function EmailSignUpScreen() {
  const router = useRouter();
  const { signUpWithEmail } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const { control, handleSubmit, formState } = useForm<EmailPasswordValues>({
    resolver: zodResolver(emailPasswordSchema),
    defaultValues: { email: '', password: '' },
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
    const result = await signUpWithEmail(values.email, values.password);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    router.replace('/sign-in/profile');
  });

  return (
    <Screen
      keyboardAware
      header={<ScreenHeader title="Criar conta" subtitle="O e-mail será o seu acesso ao app." />}
      footer={
        <Button
          label="Continuar"
          onPress={submit}
          loading={formState.isSubmitting}
          loadingLabel="Criando…"
          testID="sign-up-submit"
        />
      }
    >
      <View style={styles.form}>
        <AppText variant="body" color="textSecondary">
          Depois você informa como quer ser chamado. A senha precisa ter pelo menos 6 caracteres.
        </AppText>
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField
              label="E-mail"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="voce@exemplo.com"
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField
              label="Senha"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              placeholder="No mínimo 6 caracteres"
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
  form: { gap: spacing.sm },
});
