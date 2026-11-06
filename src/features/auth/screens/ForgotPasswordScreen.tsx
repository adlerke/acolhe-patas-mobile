import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { passwordResetSchema, type PasswordResetValues } from '@/domain';
import { AppText, Button, FeedbackBanner, Screen, ScreenHeader, TextField } from '@/shared/components';
import { spacing } from '@/shared/theme';

import { useSession } from '../SessionProvider';

export function ForgotPasswordScreen() {
  const { sendPasswordReset } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const { control, handleSubmit, formState } = useForm<PasswordResetValues>({
    resolver: zodResolver(passwordResetSchema),
    defaultValues: { email: '' },
    mode: 'onTouched',
  });

  const submit = handleSubmit(async (values) => {
    setError(null);
    const result = await sendPasswordReset(values.email);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setSent(true);
  });

  return (
    <Screen
      keyboardAware
      header={<ScreenHeader title="Redefinir senha" subtitle="Enviaremos um link para o seu e-mail." />}
      footer={
        <Button
          label="Enviar link"
          onPress={submit}
          loading={formState.isSubmitting}
          loadingLabel="Enviando…"
          disabled={sent}
          testID="forgot-password-submit"
        />
      }
    >
      <View style={styles.form}>
        <AppText variant="body" color="textSecondary">
          Se houver uma conta com esse e-mail, você recebe o link para escolher uma senha nova.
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
              editable={!sent}
            />
          )}
        />
        {error ? <FeedbackBanner tone="error" message={error} /> : null}
        {sent ? (
          <FeedbackBanner
            tone="success"
            message="Se houver uma conta com esse e-mail, enviamos o link para redefinir a senha."
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.sm },
});
