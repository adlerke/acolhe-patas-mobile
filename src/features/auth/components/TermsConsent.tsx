import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';
import { legalPageUrl } from '@/shared/legal';
import { openInAppBrowser } from '@/shared/utils/openInAppBrowser';

export function TermsConsent({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel="Concordo com os termos de uso e a política de privacidade"
        onPress={() => onChange(!checked)}
        style={[styles.box, checked && styles.boxOn]}
      >
        {checked ? <Icon name="checkmark" size={16} color="surface" /> : null}
      </Pressable>
      <AppText variant="bodySmall" style={styles.copy}>
        Li e concordo com os{' '}
        <AppText variant="bodySmall" color="primary" onPress={() => void openInAppBrowser(legalPageUrl('termos'))}>
          termos de uso
        </AppText>{' '}
        e a{' '}
        <AppText variant="bodySmall" color="primary" onPress={() => void openInAppBrowser(legalPageUrl('privacidade'))}>
          política de privacidade
        </AppText>
        .
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  box: {
    width: 22,
    height: 22,
    marginTop: 2,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary },
  copy: { flex: 1 },
});
