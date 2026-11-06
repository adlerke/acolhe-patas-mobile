import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { recognitionRoleLabel, type Recognition } from "@/domain";
import {
  AppText,
  Card,
  Icon,
  LogoSymbol,
  PhotoView,
  Screen,
  ScreenHeader,
} from "@/shared/components";
import { colors, elevation, radii, spacing } from "@/shared/theme";

import { useMyRecognitions } from "./useMyRecognitions";

export function AchievementsScreen() {
  const router = useRouter();
  const { items, error } = useMyRecognitions();

  return (
    <Screen header={<ScreenHeader title="Patas acolhidas" />}>
      <View style={styles.stack}>
        <AppText variant="body" color="textSecondary">
          Cada cartão é um animal que foi acolhido com a sua ajuda.
        </AppText>
        {error ? (
          <AppText variant="bodySmall" color="danger">
            {error}
          </AppText>
        ) : null}
        {items === null ? (
          <AppText variant="body" color="textSecondary">
            Carregando…
          </AppText>
        ) : null}
        {items?.length === 0 ? <EmptyKeepsake /> : null}
        {items?.map((item) => (
          <KeepsakeCard
            key={item.id}
            item={item}
            onPress={() =>
              router.push({
                pathname: "/achievements/[id]",
                params: { id: item.id },
              })
            }
          />
        ))}
      </View>
    </Screen>
  );
}

function KeepsakeCard({
  item,
  onPress,
}: {
  item: Recognition;
  onPress: () => void;
}) {
  const photo = item.photoUri
    ? { uri: item.photoUri, width: null, height: null }
    : null;

  return (
    <Card
      tone="primary"
      style={styles.keepsake}
      accessibilityLabel={`Você ajudou a acolher ${item.occurrenceId}`}
      accessibilityHint="Abre o recado deste animal"
      onPress={onPress}
    >
      <View style={styles.row}>
        <View style={styles.thumb}>
          {photo ? (
            <PhotoView
              photo={photo}
              accessibilityLabel={`Foto do animal ${item.occurrenceId}`}
              aspectRatio={1}
              rounded="pill"
              compact
            />
          ) : (
            <View style={styles.fallback}>
              <LogoSymbol size={36} />
            </View>
          )}
        </View>
        <View style={styles.copy}>
          {/* <AppText variant="label" color="primary">
            Você ajudou a acolher
          </AppText> */}
          <AppText variant="cardTitle" color="primary">
            {item.occurrenceId}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Você ajudou a acolher com:
          </AppText>
          <View style={styles.pill}>
            <AppText variant="caption" color="primary">
              {recognitionRoleLabel(item.role)}
            </AppText>
          </View>
        </View>
        <Icon name="chevron-forward" size="md" color="primary" />
      </View>
    </Card>
  );
}

function EmptyKeepsake() {
  return (
    <Card padded={false} tone="primary" style={styles.keepsake}>
      <View style={styles.band}>
        <Icon name="paw" size="sm" color="accent" />
        <AppText variant="label" color="textInverse">
          Sua primeira pata acolhida
        </AppText>
      </View>
      <View style={styles.body}>
        <View style={styles.ring}>
          <View style={styles.fallback}>
            <LogoSymbol size={56} />
          </View>
        </View>
        <AppText variant="body" align="center" color="textSecondary">
          Quando um animal que você registrou ou avistou for resgatado, o recado
          dele aparece aqui.
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  keepsake: {
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...elevation.medium,
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  copy: { flex: 1, gap: spacing.xxs, alignItems: "flex-start" },
  band: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  body: {
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  thumb: {
    width: 72,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.accent,
    overflow: "hidden",
    backgroundColor: colors.primarySoft,
  },
  ring: {
    width: 120,
    borderRadius: radii.pill,
    borderWidth: 5,
    borderColor: colors.accent,
    overflow: "hidden",
    backgroundColor: colors.primarySoft,
  },
  fallback: { aspectRatio: 1, alignItems: "center", justifyContent: "center" },
  pill: {
    borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
});
