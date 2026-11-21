import Constants from "expo-constants";
import { StyleSheet, View } from "react-native";

import { AppText, Card, Screen, ScreenHeader } from "@/shared/components";
import { LEGAL_DOCUMENT_VERSION, legalPageUrl } from "@/shared/legal";
import { spacing } from "@/shared/theme";
import { openInAppBrowser } from "@/shared/utils/openInAppBrowser";

const appVersion = Constants.expoConfig?.version;

export function AboutScreen() {
  return (
    <Screen header={<ScreenHeader title="Sobre o app" />}>
      <View style={styles.stack}>
        <Card>
          <View style={styles.copy}>
            <AppText variant="sectionTitle">Acolhe Patas</AppText>
            {appVersion ? (
              <AppText variant="bodySmall" color="textSecondary">
                Versão {appVersion}
              </AppText>
            ) : null}
            <AppText variant="body" color="textSecondary">
              O Acolhe Patas reúne pessoas e organizações da mesma cidade para cuidar de animais em situação de rua.
            </AppText>
            <AppText variant="body" color="textSecondary">
              Você registra um animal encontrado, com foto, local e a condição observada. Quem vir o mesmo animal pode
              acrescentar um novo avistamento. As organizações da cidade acompanham esses registros e, depois do
              resgate, podem publicar o perfil do animal para adoção.
            </AppText>
            <AppText variant="body" color="textSecondary">
              Pela aba Adoção, você vê os animais disponíveis na sua cidade e fala com a organização responsável pelo
              WhatsApp ou pelo Instagram. O app também mostra campanhas da cidade, como vacinação e castração, o canal
              para denunciar maus-tratos e as organizações que atuam onde você mora.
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
