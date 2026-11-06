import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, sizes, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface ChipOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: IconName;
}

interface BaseProps<T extends string> {
  readonly options: readonly ChipOption<T>[];
  readonly accessibilityLabel: string;
}

interface SingleProps<T extends string> extends BaseProps<T> {
  readonly multiple?: false;
  readonly value: T | null;
  readonly onChange: (value: T) => void;
}

interface MultipleProps<T extends string> extends BaseProps<T> {
  readonly multiple: true;
  readonly value: readonly T[];
  readonly onChange: (value: T[]) => void;
  readonly max?: number;
}

export type ChipGroupProps<T extends string> = SingleProps<T> | MultipleProps<T>;

/** Seletor de opções em formato de chips, com seleção simples ou múltipla. */
export function ChipGroup<T extends string>(props: ChipGroupProps<T>) {
  const isSelected = (value: T) =>
    props.multiple ? props.value.includes(value) : props.value === value;

  const toggle = (value: T) => {
    if (props.multiple) {
      const current = props.value;
      if (current.includes(value)) props.onChange(current.filter((v) => v !== value));
      else if (props.max === undefined || current.length < props.max) props.onChange([...current, value]);
    } else {
      props.onChange(value);
    }
  };

  return (
    <View
      style={styles.wrap}
      accessibilityRole={props.multiple ? undefined : 'radiogroup'}
      accessibilityLabel={props.accessibilityLabel}
    >
      {props.options.map((option) => {
        const selected = isSelected(option.value);
        return (
          <Pressable
            key={option.value}
            onPress={() => toggle(option.value)}
            accessibilityRole={props.multiple ? 'checkbox' : 'radio'}
            aria-checked={selected}
            accessibilityLabel={option.label}
            style={({ pressed }) => [
              styles.chip,
              selected ? styles.chipSelected : styles.chipIdle,
              pressed && !selected && styles.chipPressed,
            ]}
          >
            {selected ? (
              <Icon name="checkmark" size="sm" color="onPrimary" />
            ) : option.icon ? (
              <Icon name={option.icon} size="sm" color="textSecondary" />
            ) : null}
            <AppText variant="label" color={selected ? 'onPrimary' : 'text'}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    minHeight: sizes.chipHeight,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  chipIdle: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipPressed: { backgroundColor: colors.primarySubtle },
});
