import { Linking, Pressable, StyleSheet, View } from "react-native";

import { AppText, FeedbackBanner, Icon } from "@/shared/components";
import { colors, spacing } from "@/shared/theme";

const LINES = [
  {
    label: "Emergência (Polícia Militar)",
    number: "190",
    hint: "Risco imediato à vida ou flagrante.",
  },
  {
    label: "Disque Denúncia (vários estados)",
    number: "181",
    hint: "Denúncia anônima — confirme o serviço na sua região.",
  },
  {
    label: "IBAMA — fauna silvestre",
    number: "0800618080",
    hint: "Maus-tratos ou comércio ilegal de animais silvestres.",
  },
] as const;

/** Referência pública de canais oficiais. O app não realiza a denúncia por estes números. */
export function AnimalViolenceHelplineBanner() {
  return (
    <View style={styles.wrap}>
      {/* <FeedbackBanner
        tone="info"
        title="Canais oficiais de denúncia"
        message="O envio por este formulário organiza o relato no aplicativo. Para denúncia imediata ou anônima, utilize os telefones abaixo e confirme o atendimento na sua cidade."
      /> */}
      <View style={styles.list}>
        {LINES.map((line) => (
          <Pressable
            key={line.number}
            onPress={() => void Linking.openURL(`tel:${line.number}`)}
            accessibilityRole="button"
            accessibilityLabel={`Ligar para ${line.label}, ${line.number}`}
            style={({ pressed }) => [
              styles.line,
              pressed && styles.linePressed,
            ]}
          >
            <View style={styles.lineText}>
              <AppText variant="label">{line.label}</AppText>
              <AppText variant="caption" color="textSecondary">
                {line.hint}
              </AppText>
            </View>
            <View style={styles.call}>
              <Icon name="call-outline" size="sm" color="primary" />
              <AppText variant="bodyMedium" color="primary">
                {line.number}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  list: { gap: spacing.xs },
  line: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linePressed: { backgroundColor: colors.primarySubtle },
  lineText: { flex: 1, gap: 2 },
  call: { flexDirection: "row", alignItems: "center", gap: spacing.xxs },
});
