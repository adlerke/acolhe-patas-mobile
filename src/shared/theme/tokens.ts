import { Platform, type ViewStyle } from 'react-native';

import { colors } from './colors';

/** Escala baseada em múltiplos de 4. */
export const spacing = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 56,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

function shadow(offsetY: number, blur: number, opacity: number, androidElevation: number): ViewStyle {
  return Platform.select<ViewStyle>({
    android: { elevation: androidElevation },
    default: {
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: offsetY },
      shadowRadius: blur,
      shadowOpacity: opacity,
    },
  });
}

export const elevation = {
  none: {} as ViewStyle,
  low: shadow(1, 3, 0.06, 1),
  medium: shadow(4, 12, 0.08, 3),
  high: shadow(8, 24, 0.12, 8),
} as const;

export const iconSizes = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  hero: 48,
} as const;

/** Alturas mínimas pensadas para áreas de toque confortáveis (≥ 44 pt). */
export const sizes = {
  buttonHeight: 52,
  buttonHeightCompact: 44,
  inputHeight: 52,
  touchTarget: 44,
  chipHeight: 40,
  tabBarHeight: 64,
  headerHeight: 56,
  avatar: 56,
  thumbnail: 72,
  contentMaxWidth: 560,
} as const;

export const layers = {
  base: 0,
  sticky: 10,
  overlay: 100,
  modal: 200,
  toast: 300,
} as const;

export const interaction = {
  pressedOpacity: 0.85,
  disabledOpacity: 0.5,
  hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
} as const;

export const borders = {
  hairline: 1,
  focus: 2,
} as const;
