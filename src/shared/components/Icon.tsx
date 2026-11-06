import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { colors, iconSizes, type ColorToken } from '@/shared/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export interface IconProps {
  readonly name: IconName;
  readonly size?: keyof typeof iconSizes | number;
  readonly color?: ColorToken;
}

export function Icon({ name, size = 'md', color = 'text' }: IconProps) {
  const pixels = typeof size === 'number' ? size : iconSizes[size];
  return <Ionicons name={name} size={pixels} color={colors[color]} aria-hidden />;
}
