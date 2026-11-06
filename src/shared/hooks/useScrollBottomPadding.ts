import { createContext, createElement, useContext, type ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/shared/theme';

const TabSceneContext = createContext(false);

/** Envolve o navigator de abas. O conteúdo dessas telas já fica acima da tab bar. */
export function TabSceneProvider({ children }: { readonly children: ReactNode }) {
  return createElement(TabSceneContext.Provider, { value: true }, children);
}

/**
 * Folga visual acima da barra do sistema ou da tab bar.
 * A tab bar já inclui `insets.bottom` (home indicator no iOS, gestos ou botões no Android).
 */
const CONTENT_GAP = spacing.md;

function useSystemBottomInset(): number {
  const insets = useSafeAreaInsets();
  const insideTabs = useContext(TabSceneContext);
  return insideTabs ? 0 : insets.bottom;
}

/** Padding de scroll: inset do sistema (fora das abas) + folga curta. */
export function useScrollBottomPadding(gap = CONTENT_GAP): number {
  return useSystemBottomInset() + gap;
}

/** Padding de rodapé fixo: o mesmo inset, com folga menor que o scroll. */
export function useFooterBottomPadding(): number {
  return useSystemBottomInset() + spacing.sm;
}
