import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { listActiveCampaigns } from "@/domain";
import { useSession } from "@/features/auth/SessionProvider";
import { useServices } from "@/infrastructure/services/ServicesProvider";
import { AppText, Icon } from "@/shared/components";
import { useAsyncResource } from "@/shared/hooks/useAsyncResource";
import { colors, elevation, radii, spacing } from "@/shared/theme";

export function HomeQuickActions() {
  const router = useRouter();
  const services = useServices();
  const { session } = useSession();
  const cityId = session?.user.city?.id ?? (services.demo ? 'estancia-se' : null);
  const campaigns = useAsyncResource(
    () => listActiveCampaigns(services, cityId),
    [services, cityId],
    { refetchOnFocus: true },
  );

  const reloadCampaigns = campaigns.reload;
  useEffect(() => {
    if (!services.demo) return;
    return services.demo.subscribe(() => reloadCampaigns());
  }, [services.demo, reloadCampaigns]);

  const ready = campaigns.status === "success" || campaigns.status === "error";
  const showCampaigns =
    campaigns.status === "success" && campaigns.data.length > 0;

  return (
    <View style={styles.stack}>
      <SecondaryAction
        tone="danger"
        icon="shield-outline"
        title="Denunciar maus-tratos"
        subtitle="Relate violência contra animais."
        onPress={() => router.push("/report-abuse")}
        testID="home-report-abuse"
      />
      {ready && showCampaigns ? (
        <SecondaryAction
          tone="primary"
          icon="megaphone-outline"
          title="Campanhas"
          subtitle="Vacinação e ações na cidade."
          onPress={() => router.push("/campaigns")}
          testID="home-campaigns"
        />
      ) : null}
    </View>
  );
}

function SecondaryAction({
  tone,
  icon,
  title,
  subtitle,
  onPress,
  testID,
}: {
  tone: "danger" | "primary";
  icon: "shield-outline" | "megaphone-outline";
  title: string;
  subtitle?: string;
  onPress: () => void;
  testID?: string;
}) {
  const iconBg = tone === "danger" ? colors.dangerSoft : colors.primarySoft;
  const iconColor = tone === "danger" ? "danger" : "primary";
  const borderCue =
    tone === "danger" ? { borderColor: colors.danger, borderWidth: 1 } : null;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle ?? title}
      style={({ pressed }) => [
        styles.action,
        borderCue,
        pressed && styles.actionPressed,
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Icon name={icon} size="md" color={iconColor} />
      </View>
      <View style={styles.texts}>
        <AppText variant="cardTitle" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <Icon
        name="chevron-forward"
        size="sm"
        color={tone === "danger" ? "danger" : "textSecondary"}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm, width: "100%" },
  action: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...elevation.low,
  },
  actionPressed: { backgroundColor: colors.surfaceMuted },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { flex: 1, gap: 2, minWidth: 0 },
});
