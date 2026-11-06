import { useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { recognitionRoleLabel, type Recognition } from '@/domain';
import { AppText, Button, FeedbackBanner, Logo, LogoSymbol, PhotoView, Screen, ScreenHeader } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';
import { formatDate } from '@/shared/utils/format';

import { useMyRecognitions } from './useMyRecognitions';

export function AchievementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, error } = useMyRecognitions();
  const item = items?.find((recognition) => recognition.id === id) ?? null;

  return (
    <Screen header={<ScreenHeader title="Pata acolhida" />}>
      {error ? <AppText variant="bodySmall" color="danger">{error}</AppText> : null}
      {items === null ? <AppText variant="body" color="textSecondary">Carregando…</AppText> : null}
      {items && !item && !error ? (
        <AppText variant="body" color="textSecondary">Esta pata acolhida não está na sua conta.</AppText>
      ) : null}
      {item ? <WelcomeCard item={item} /> : null}
    </Screen>
  );
}

function WelcomeCard({ item }: { item: Recognition }) {
  const shotRef = useRef<View>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const photo = item.photoUri ? { uri: item.photoUri, width: null, height: null } : null;

  const share = async () => {
    setShareError(null);
    if (!shotRef.current) return;
    if (!(await Sharing.isAvailableAsync())) {
      setShareError('Não foi possível abrir o compartilhamento neste aparelho.');
      return;
    }
    try {
      const captured = await captureRef(shotRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const uri = captured.startsWith('file://') ? captured : `file://${captured}`;
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Compartilhar pata acolhida',
      });
    } catch {
      setShareError('Não foi possível gerar a imagem para compartilhar.');
    }
  };

  return (
    <View style={styles.card}>
      <View ref={shotRef} collapsable={false} style={styles.shot}>
        <Logo layout="stacked" size={72} />
        <View style={styles.ring}>
          {photo ? (
            <PhotoView
              photo={photo}
              accessibilityLabel={`Foto do animal ${item.occurrenceId}`}
              aspectRatio={1}
              rounded="pill"
            />
          ) : (
            <View style={styles.fallback}>
              <LogoSymbol size={88} />
            </View>
          )}
        </View>
        <AppText variant="screenTitle" color="primary" style={styles.code}>
          {item.occurrenceId}
        </AppText>
        <AppText variant="body" align="center">
          {item.message}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {recognitionRoleLabel(item.role)} · {formatDate(item.createdAt)}
        </AppText>
      </View>
      {shareError ? <FeedbackBanner tone="error" message={shareError} /> : null}
      <Button
        label="Compartilhar"
        loadingLabel="Preparando…"
        variant="secondary"
        onPress={share}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  shot: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },
  ring: {
    width: 220,
    borderRadius: 999,
    borderWidth: 8,
    borderColor: colors.accent,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  fallback: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  code: { textAlign: 'center' },
});
