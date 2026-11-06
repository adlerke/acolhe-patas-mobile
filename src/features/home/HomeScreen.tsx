import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { listMyOccurrences, listRecentUpdates } from "@/domain";
import { useCurrentUser } from "@/features/auth/SessionProvider";
import { useRegistrationDraft } from "@/features/occurrences/registration/RegistrationDraftProvider";
import { useServices } from "@/infrastructure/services/ServicesProvider";
import {
  AppText,
  BottomSheet,
  Card,
  FeedbackBanner,
  Icon,
  Logo,
  Screen,
  StatusBadge,
  type IconName,
} from "@/shared/components";
import { useAsyncResource } from "@/shared/hooks/useAsyncResource";
import { colors, elevation, radii, spacing } from "@/shared/theme";

import { HomeQuickActions } from "./components/HomeQuickActions";
import { RecentUpdates } from "./components/RecentUpdates";

export function HomeScreen() {
  const router = useRouter();
  const services = useServices();
  const user = useCurrentUser();
  const draft = useRegistrationDraft();
  const [resumeOpen, setResumeOpen] = useState(false);

  const summary = useAsyncResource(
    async () => {
      const [occurrences, paws] = await Promise.all([
        listMyOccurrences(services, user.id),
        services.recognitions.listMine(user.id),
      ]);
      if (!occurrences.ok) return occurrences;
      if (!paws.ok) return paws;
      return {
        ok: true as const,
        value: {
          occurrences: occurrences.value.length,
          paws: paws.value.length,
        },
      };
    },
    [services, user.id],
    { refetchOnFocus: true },
  );

  const updates = useAsyncResource(
    () => listRecentUpdates(services, user.id, user.city?.id ?? null),
    [services, user.id, user.city?.id],
    {
      refetchOnFocus: true,
    },
  );

  const startRegistration = () => {
    if (draft.hasProgress()) {
      setResumeOpen(true);
      return;
    }
    router.push("/register");
  };

  const firstName = user.displayName.split(" ")[0] ?? user.displayName;

  return (
    <Screen
      refreshing={summary.refreshing || updates.refreshing}
      onRefresh={() => {
        summary.refresh();
        updates.refresh();
      }}
    >
      <View style={styles.topBar}>
        <Logo size={36} />
        {services.demo ? (
          <StatusBadge
            label="Demonstração"
            tone="accent"
            icon="flask-outline"
          />
        ) : null}
      </View>

      <View style={styles.hero}>
        <AppText variant="bodyMedium" color="textSecondary">
          Olá, {firstName}
        </AppText>
        <AppText variant="headline" accessibilityRole="header">
          Vamos cuidar de quem precisa?
        </AppText>
      </View>

      <View style={styles.cards}>
        <Pressable
          onPress={startRegistration}
          accessibilityRole="button"
          accessibilityLabel="Registrar animal encontrado"
          accessibilityHint="Inicia o cadastro em etapas"
          testID="home-register"
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        >
          <View style={styles.ctaIcon}>
            <Icon name="add" size="xl" color="primary" />
          </View>
          <View style={styles.ctaTexts}>
            <AppText variant="sectionTitle" color="textInverse">
              Registrar animal encontrado
            </AppText>
            <AppText
              variant="bodySmall"
              color="textInverse"
              style={styles.ctaSubtitle}
            >
              Foto, local e condição observada, em poucas etapas.
            </AppText>
          </View>
          <Icon name="arrow-forward" size="lg" color="accent" />
        </Pressable>

        <HomeQuickActions />

        <View style={styles.shortcuts}>
          <Shortcut
            icon="folder-open-outline"
            title="Minhas ocorrências"
            count={summary.data?.occurrences}
            loading={summary.status === "loading"}
            onPress={() => router.navigate("/occurrences")}
          />
          <Shortcut
            icon="paw-outline"
            title="Patas acolhidas"
            count={summary.data?.paws}
            loading={summary.status === "loading"}
            onPress={() => router.push("/achievements")}
          />
        </View>

        <RecentUpdates
          state={updates}
          onOpen={(id) =>
            router.push({ pathname: "/occurrence/[id]", params: { id } })
          }
        />
      </View>

      {services.demo ? (
        <FeedbackBanner
          tone="demo"
          title="Dados de demonstração"
          message="Animais, locais, pessoas e organizações exibidos são fictícios e servem apenas para testar o aplicativo."
        />
      ) : null}

      <BottomSheet
        visible={resumeOpen}
        title="Você tem um cadastro em andamento"
        onClose={() => setResumeOpen(false)}
        options={[
          {
            key: "resume",
            label: "Continuar cadastro",
            description: "Os dados preenchidos foram mantidos.",
            icon: "play-outline",
            onSelect: () => router.push("/register"),
          },
          {
            key: "restart",
            label: "Começar um novo cadastro",
            description: "Descarta os dados do cadastro anterior.",
            icon: "refresh-outline",
            onSelect: () => {
              draft.discard();
              router.push("/register");
            },
          },
        ]}
      />
    </Screen>
  );
}

function Shortcut({
  icon,
  title,
  count,
  loading,
  onPress,
}: {
  icon: IconName;
  title: string;
  count: number | undefined;
  loading: boolean;
  onPress: () => void;
}) {
  const countLabel =
    count === undefined ? (loading ? "…" : "—") : String(count);
  return (
    <Card
      onPress={onPress}
      style={styles.shortcut}
      accessibilityLabel={count === undefined ? title : `${title}: ${count}`}
    >
      <View style={styles.shortcutIcon}>
        <Icon name={icon} color="primary" />
      </View>
      <AppText variant="sectionTitle">{countLabel}</AppText>
      <AppText variant="label" color="textSecondary">
        {title}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hero: { gap: spacing.xxs, marginTop: spacing.xs },
  cards: { gap: spacing.sm },
  cta: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    ...elevation.medium,
  },
  ctaPressed: { backgroundColor: colors.primaryPressed },
  ctaIcon: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaTexts: { flex: 1, gap: 2 },
  ctaSubtitle: { opacity: 0.88 },
  shortcuts: { flexDirection: "row", gap: spacing.sm },
  shortcut: { flex: 1, gap: spacing.xxs },
  shortcutIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xxs,
  },
});
