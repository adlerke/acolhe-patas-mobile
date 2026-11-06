/**
 * Paleta oficial do Acolhe Patas. Os cinco valores de `brand` são fixos pela
 * identidade visual; os demais são derivações para bordas, fundos suaves e estados.
 */
export const brand = {
  green: "#1B5C3C",
  yellow: "#FFB300",
  offWhite: "#F8F7F3",
  sage: "#6B7C6B",
  ink: "#1F2937",
} as const;

export const colors = {
  primary: brand.green,
  primaryPressed: "#154A30",
  primarySoft: "#E7EFEA",
  primarySubtle: "#F0F5F1",
  onPrimary: "#FFFFFF",

  accent: brand.yellow,
  accentSoft: "#FFF3D1",
  onAccent: brand.ink,

  background: brand.offWhite,
  surface: "#FFFFFF",
  surfaceMuted: "#F1EFE9",

  text: brand.ink,
  textSecondary: brand.sage,
  textDisabled: "#9CA59C",
  textInverse: "#FFFFFF",

  border: "#CDD3CB",
  borderStrong: "#CDD3CB",
  borderFocus: brand.green,

  danger: "#B42318",
  dangerSoft: "#FCEDEB",
  warning: "#8A5A00",
  warningSoft: "#FFF3D1",
  info: "#2F5D7C",
  infoSoft: "#EAF1F6",
  success: brand.green,
  successSoft: "#E7EFEA",

  overlay: "rgba(31, 41, 55, 0.45)",
  shadow: "#1F2937",
  transparent: "transparent",
} as const;

export type ColorToken = keyof typeof colors;
