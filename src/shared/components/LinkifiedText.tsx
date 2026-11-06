import { useMemo } from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { colors, typography, type ColorToken, type TypographyVariant } from '@/shared/theme';
import { openInAppBrowser } from '@/shared/utils/openInAppBrowser';

const URL_PATTERN =
  /https?:\/\/[^\s]+|www\.[^\s]+|\b[a-z0-9][-a-z0-9]*(?:\.[a-z0-9][-a-z0-9]*)+\.[a-z]{2,}(?::\d+)?(?:\/[^\s]*)?/gi;

type Segment = { type: 'text'; value: string } | { type: 'link'; value: string; href: string };

function trimUrlEdges(raw: string): string {
  return raw.replace(/[.,;:!?)+\]}>"']+$/, '');
}

function normalizeHref(raw: string): string {
  const trimmed = trimUrlEdges(raw);
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('www.')) return `https://${trimmed}`;
  return `https://${trimmed}`;
}

function splitLinkifiedText(text: string): Segment[] {
  const source = text.trim();
  if (!source) return [{ type: 'text', value: '' }];

  const segments: Segment[] = [];
  let lastIndex = 0;
  for (const match of source.matchAll(URL_PATTERN)) {
    const raw = match[0];
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ type: 'text', value: source.slice(lastIndex, index) });
    }
    const value = trimUrlEdges(raw);
    if (value.length > 0) {
      segments.push({ type: 'link', value, href: normalizeHref(value) });
    }
    lastIndex = index + raw.length;
  }
  if (lastIndex < source.length) {
    segments.push({ type: 'text', value: source.slice(lastIndex) });
  }
  return segments.length > 0 ? segments : [{ type: 'text', value: source }];
}

export function LinkifiedText({
  children,
  variant = 'body',
  color = 'text',
  style,
  linkStyle,
}: {
  readonly children: string;
  readonly variant?: TypographyVariant;
  readonly color?: ColorToken;
  readonly style?: StyleProp<TextStyle>;
  readonly linkStyle?: StyleProp<TextStyle>;
}) {
  const segments = useMemo(() => splitLinkifiedText(children), [children]);
  const baseStyle = useMemo(
    () => [typography[variant], { color: colors[color] }, style],
    [variant, color, style],
  );

  return (
    <Text style={baseStyle} maxFontSizeMultiplier={1.6}>
      {segments.map((segment, index) =>
        segment.type === 'text' ? (
          segment.value
        ) : (
          <Text
            key={`${index}-${segment.href}`}
            accessibilityRole="link"
            suppressHighlighting={false}
            onPress={() => void openInAppBrowser(segment.href)}
            style={[typography[variant], styles.link, linkStyle]}
          >
            {segment.value}
          </Text>
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  link: { color: colors.primary, textDecorationLine: 'underline' },
});
