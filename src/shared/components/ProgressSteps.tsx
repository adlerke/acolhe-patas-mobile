import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/shared/theme';

import { AppText } from './AppText';

export interface ProgressStepsProps {
  readonly current: number;
  readonly total: number;
  readonly label: string;
}

export function ProgressSteps({ current, total, label }: ProgressStepsProps) {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Etapa ${current} de ${total}: ${label}`}
      accessibilityValue={{ min: 1, max: total, now: current }}
    >
      <View style={styles.row}>
        <AppText variant="overline" color="primary">
          ETAPA {current} DE {total}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {label}
        </AppText>
      </View>
      <View style={styles.track}>
        {Array.from({ length: total }, (_, index) => (
          <View
            key={index}
            style={[
              styles.segment,
              index < current - 1 && styles.done,
              index === current - 1 && styles.active,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { flexDirection: 'row', gap: spacing.xxs },
  segment: { flex: 1, height: 6, borderRadius: radii.pill, backgroundColor: colors.border },
  done: { backgroundColor: colors.primary },
  active: { backgroundColor: colors.accent },
});
