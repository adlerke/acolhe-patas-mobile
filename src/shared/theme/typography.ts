import type { TextStyle } from "react-native";

export const fontFamilies = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semiBold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
} as const;

export type FontWeightName = keyof typeof fontFamilies;

/**
 * No Android, combinar `fontWeight` com fontes customizadas faz o sistema
 * substituir a família; por isso o peso é sempre expresso pela própria família.
 */
export const typography = {
  headline: {
    fontFamily: fontFamilies.bold,
    fontSize: 28,
    lineHeight: 40,
    letterSpacing: -0.4,
  },
  screenTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.2,
  },
  sectionTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 28,
  },
  cardTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
  },
  body: { fontFamily: fontFamilies.regular, fontSize: 16, lineHeight: 24 },
  bodyMedium: { fontFamily: fontFamilies.medium, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: fontFamilies.regular, fontSize: 14, lineHeight: 21 },
  label: { fontFamily: fontFamilies.medium, fontSize: 14, lineHeight: 20 },
  button: { fontFamily: fontFamilies.semiBold, fontSize: 16, lineHeight: 22 },
  caption: { fontFamily: fontFamilies.regular, fontSize: 13, lineHeight: 18 },
  overline: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
