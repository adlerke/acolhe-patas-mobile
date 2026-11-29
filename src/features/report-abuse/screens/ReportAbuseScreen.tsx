import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";

import {
  ABUSE_REPORT_LIMITS,
  EMPTY_ABUSE_REPORT_FORM,
  abuseReportFormSchema,
  submitAbuseReport,
  type AbuseReportFormValues,
} from "@/domain";
import { useCurrentUser } from "@/features/auth/SessionProvider";
import { LocationField } from "@/features/occurrences/components/LocationField";
import { PhotoPicker } from "@/features/occurrences/components/PhotoPicker";
import { usePreferences } from "@/features/profile/PreferencesProvider";
import { useServices } from "@/infrastructure/services/ServicesProvider";
import {
  AppText,
  Button,
  FeedbackBanner,
  Screen,
  ScreenHeader,
  TextField,
} from "@/shared/components";
import { spacing } from "@/shared/theme";

import { AnimalViolenceHelplineBanner } from "../components/AnimalViolenceHelplineBanner";

export function ReportAbuseScreen() {
  const router = useRouter();
  const services = useServices();
  const user = useCurrentUser();
  const { preferences } = usePreferences();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const { control, handleSubmit, formState } = useForm<AbuseReportFormValues>({
    resolver: zodResolver(abuseReportFormSchema),
    defaultValues: EMPTY_ABUSE_REPORT_FORM,
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    const result = await submitAbuseReport(services, values, user.id);
    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }
    setSent(true);
  });

  if (sent) {
    return (
      <Screen
        header={<ScreenHeader title="Denúncia registrada" backIcon="close" />}
        footer={
          <Button
            label="Voltar ao início"
            onPress={() => router.dismissTo("/")}
          />
        }
      >
        <FeedbackBanner
          tone="success"
          title="Informações recebidas"
          message={
            services.demo
              ? "Obrigado por relatar. Este registro fica armazenado localmente na demonstração. Em situação de risco, utilize os canais oficiais abaixo."
              : "Obrigado por relatar. As organizações da sua cidade recebem este registro. Em situação de risco, utilize os canais oficiais abaixo."
          }
        />
        <AnimalViolenceHelplineBanner />
      </Screen>
    );
  }

  const validationIssue = [
    formState.errors.location,
    formState.errors.description,
  ].find((error) => error?.message)?.message;

  return (
    <Screen
      keyboardAware
      header={
        <ScreenHeader
          title="Denunciar maus-tratos"
          subtitle="Descreva o que você viu. A foto é opcional, mas ajuda a documentar a situação."
        />
      }
      footer={
        <View style={styles.footer}>
          {submitError ? (
            <FeedbackBanner tone="error" message={submitError} />
          ) : null}
          {!submitError && validationIssue ? (
            <FeedbackBanner tone="error" message={validationIssue} />
          ) : null}
          <Button
            label={submitError ? "Tentar enviar novamente" : "Enviar denúncia"}
            onPress={onSubmit}
            loading={formState.isSubmitting}
            loadingLabel="Enviando…"
            icon="shield-outline"
            testID="report-abuse-submit"
          />
        </View>
      }
    >
      <FeedbackBanner
        tone="warning"
        message="Este formulário não substitui uma denúncia policial ou do Ministério Público. Em emergência, ligue 190."
      />
      <AnimalViolenceHelplineBanner />

      <Controller
        control={control}
        name="photo"
        render={({ field }) => (
          <PhotoPicker
            value={field.value}
            onChange={field.onChange}
            label="Foto (opcional)"
            helper="Não se exponha ao risco para fotografar. Registre apenas se for seguro."
          />
        )}
      />
      <Controller
        control={control}
        name="location"
        render={({ field, fieldState }) => (
          <View style={styles.group}>
            <AppText variant="label">Onde aconteceu?</AppText>
            <LocationField
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              autoRequest={preferences.autoRequestLocation}
              justification="Usamos sua localização somente com sua permissão para registrar onde a situação foi observada."
            />
          </View>
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => (
          <TextField
            label="O que você observou?"
            multiline
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={ABUSE_REPORT_LIMITS.description}
            placeholder="Ex.: animal amarrado sem água, agressões, abandono em via movimentada…"
            helper="Inclua horário aproximado e outros detalhes que ajudem a entender o caso."
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.sm },
  group: { gap: spacing.xs },
});
