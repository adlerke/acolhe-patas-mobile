import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { emailPasswordSchema, type EmailPasswordValues } from '@/domain';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import { AppText, Button, Divider, FeedbackBanner, Logo, Screen, TextField } from '@/shared/components';
import { spacing } from '@/shared/theme';
import { authAttemptAllowed } from '@/shared/legal';

import { TermsConsent } from '../components/TermsConsent';
import { useSession } from '../SessionProvider';

export function EmailSignInScreen() {
  const router = useRouter();
  const { signInWithEmail, signInDemo } = useSession();
  const { demo } = useServices();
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
    const result = await signInWithEmail(values.email, values.password);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    if (result.value.status === 'needs_profile') router.replace('/sign-in/profile');
  });

  const enterAsDemoProfile = async () => {
    if (!demo) return;
    setError(null);
    const result = await signInDemo(demo.demoAccount);
    if (!result.ok) setError(result.error.message);
  };

  return (
    <Screen keyboardAware>
      <View style={styles.logo}>
        <Logo size={40} />
      </View>

      <View style={styles.texts}>
        <AppText variant="screenTitle" accessibilityRole="header">
          Entrar
        </AppText>
        <AppText variant="body" color="textSecondary">
          Use o e-mail e a senha da sua conta para acompanhar os animais que você registrou.
        </AppText>
      </View>

      <View style={styles.form}>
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
              returnKeyType="next"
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
              autoComplete="current-password"
              textContentType="password"
              placeholder="Sua senha"
              returnKeyType="done"
              onSubmitEditing={submit}
            />
          )}
        />

        <TermsConsent checked={acceptedTerms} onChange={setAcceptedTerms} />
        {error ? <FeedbackBanner tone="error" message={error} /> : null}

        <Button
          label="Entrar"
          onPress={submit}
          loading={formState.isSubmitting}
          loadingLabel="Entrando…"
          testID="sign-in-email-submit"
        />
        <Button
          label="Esqueci a senha"
          variant="text"
          onPress={() => router.push('/sign-in/forgot-password')}
          testID="sign-in-forgot-password"
        />
        <Button
          label="Criar conta"
          variant="secondary"
          onPress={() => router.push('/sign-in/sign-up')}
          testID="sign-in-create-account"
        />
      </View>

      {demo ? (
        <>
          <Divider />
          <View style={styles.texts}>
            <AppText variant="bodySmall" color="textSecondary">
              Quer ver o app com registros já preenchidos? Use o perfil fictício de demonstração.
            </AppText>
            <Button
              label={`Entrar como ${demo.demoAccount.displayName}`}
              onPress={enterAsDemoProfile}
              variant="secondary"
              icon="person-outline"
              testID="sign-in-demo-profile"
            />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'flex-start', paddingTop: spacing.md },
  texts: { gap: spacing.xs },
  form: { gap: spacing.xs },
});
