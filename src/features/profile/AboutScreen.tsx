import { StyleSheet, View } from "react-native";

import { AppText, Card, Screen, ScreenHeader } from "@/shared/components";
import { LEGAL_DOCUMENT_VERSION, legalPageUrl } from "@/shared/legal";
import { spacing } from "@/shared/theme";
import { openInAppBrowser } from "@/shared/utils/openInAppBrowser";

export function AboutScreen() {
  return (
    <Screen header={<ScreenHeader title="Sobre" />}>
      <View style={styles.stack}>
        <Card>
          <View style={styles.copy}>
            <AppText variant="sectionTitle">Acolhe Patas</AppText>
            <AppText variant="body" color="textSecondary">
              O app registra animais, avistamentos e campanhas da sua cidade.
            </AppText>
          </View>
        </Card>
        <Card>
          <View style={styles.copy}>
            <AppText variant="bodySmall" color="textSecondary">
              Documentos na versão {LEGAL_DOCUMENT_VERSION}.
            </AppText>
            <AppText
              variant="body"
              color="primary"
              onPress={() => void openInAppBrowser(legalPageUrl("termos"))}
            >
              Termos de uso
            </AppText>
            <AppText
              variant="body"
              color="primary"
              onPress={() => void openInAppBrowser(legalPageUrl("privacidade"))}
            >
              Política de privacidade
            </AppText>
          </View>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  copy: { gap: spacing.sm },
});
