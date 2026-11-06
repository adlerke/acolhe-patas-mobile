import { brand, colors } from './colors';
import { borders, elevation, iconSizes, interaction, layers, radii, sizes, spacing } from './tokens';
import { fontFamilies, typography } from './typography';

export const theme = {
  brand,
  colors,
  typography,
  fontFamilies,
  spacing,
  radii,
  elevation,
  iconSizes,
  sizes,
  layers,
  interaction,
  borders,
} as const;

export type Theme = typeof theme;

export { brand, colors, typography, fontFamilies, spacing, radii, elevation, iconSizes, sizes, layers, interaction, borders };
export type { ColorToken } from './colors';
export type { TypographyVariant } from './typography';
