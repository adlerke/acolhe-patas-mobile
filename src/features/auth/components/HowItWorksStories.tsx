import { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText, Button, Logo, type IconName } from "@/shared/components";
import { colors, radii, sizes, spacing } from "@/shared/theme";

import { StoryArt } from "./StoryArt";

const STORY_MS = 7000;

interface Story {
  readonly key: string;
  readonly icon: IconName;
  readonly title: string;
  readonly text: string;
  readonly points: readonly string[];
}

const STORIES: readonly Story[] = [
  {
    key: "register",
    icon: "camera-outline",
    title: "Registre o animal",
    text: "Encontrou um animal que precisa de atenção? O cadastro guarda a foto, as características, o local e a condição que você observou.",
    points: [
      "O ponto no mapa pode ser a sua localização ou um endereço buscado.",
      "O registro fica na sua conta, em Minhas ocorrências.",
    ],
  },
  {
    key: "match",
    icon: "git-compare-outline",
    title: "Confira se é o mesmo",
    text: "Antes de criar um registro novo, o app mostra animais parecidos que estejam a até 400 metros.",
    points: [
      "A comparação usa espécie, cores, porte, pelagem, idade, coleira e a distância.",
      "Você decide se é o mesmo. Uma sugestão não confirma sozinha.",
    ],
  },
  {
    key: "follow",
    icon: "eye-outline",
    title: "Atualize e acompanhe",
    text: "Um novo avistamento atualiza o último local. Quem registrou acompanha as novidades, e as organizações da cidade veem a situação.",
    points: [
      "Também dá para denunciar maus-tratos, com o local e o que aconteceu.",
      "O app organiza as informações. O atendimento depende das organizações e dos protetores.",
    ],
  },
  {
    key: "together",
    icon: "paw-outline",
    title: "A cidade também entra",
    text: "Na sua cidade aparecem as organizações e as campanhas abertas, como vacinação e ações locais.",
    points: [
      "Quando um animal é acolhido com a sua ajuda, ele fica em Patas acolhidas.",
      "Cada pata acolhida tem uma mensagem para compartilhar.",
    ],
  },
];

export function HowItWorksStories({ onDone }: { readonly onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Story>>(null);
  const indexRef = useRef(0);
  const elapsed = useRef(0);
  const moved = useRef(false);
  const pressPageX = useRef(0);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const goTo = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(STORIES.length - 1, next));
    if (clamped === indexRef.current) return;
    indexRef.current = clamped;
    elapsed.current = 0;
    setProgress(0);
    setIndex(clamped);
    listRef.current?.scrollToIndex({ index: clamped, animated: true });
  }, []);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (!active) return;
      setReduceMotion(value);
      if (value) setProgress(1);
    });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const started = Date.now() - elapsed.current;
    const timer = setInterval(() => {
      const value = Math.min(1, (Date.now() - started) / STORY_MS);
      elapsed.current = value * STORY_MS;
      setProgress(value);
      if (value < 1) return;
      clearInterval(timer);
      goTo(indexRef.current + 1);
    }, 50);
    return () => clearInterval(timer);
  }, [index, paused, reduceMotion, goTo]);

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next === indexRef.current) return;
    indexRef.current = next;
    elapsed.current = 0;
    setProgress(reduceMotion ? 1 : 0);
    setIndex(next);
  };

  return (
    <View style={styles.root}>
      <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]}>
        <View
          style={styles.bars}
          accessibilityRole="progressbar"
          accessibilityLabel={`Story ${index + 1} de ${STORIES.length}`}
        >
          {STORIES.map((story, storyIndex) => (
            <View key={story.key} style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width:
                      storyIndex < index
                        ? "100%"
                        : storyIndex === index
                          ? `${Math.round(progress * 100)}%`
                          : "0%",
                  },
                ]}
              />
            </View>
          ))}
        </View>
        <View style={styles.topRow}>
          <Logo size={32} />
          <Pressable
            onPress={onDone}
            accessibilityRole="button"
            accessibilityLabel="Pular e ir para o login"
            hitSlop={8}
            style={styles.skip}
          >
            <AppText variant="label" color="primary">
              Pular
            </AppText>
          </Pressable>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={STORIES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        extraData={`${width}:${index}`}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, itemIndex) => ({
          length: width,
          offset: width * itemIndex,
          index: itemIndex,
        })}
        renderItem={({ item, index: itemIndex }) => (
          <View
            style={{ width }}
            accessibilityRole="adjustable"
            accessibilityLabel={`${item.title}. ${item.text} ${item.points.join(" ")}`}
            accessibilityHint="Toque na direita para o próximo story e na esquerda para o anterior. Segure para pausar."
            accessibilityActions={[
              { name: "increment" },
              { name: "decrement" },
            ]}
            onAccessibilityAction={(event) => {
              if (event.nativeEvent.actionName === "increment")
                goTo(itemIndex + 1);
              if (event.nativeEvent.actionName === "decrement")
                goTo(itemIndex - 1);
            }}
            onTouchStart={(event) => {
              moved.current = false;
              pressPageX.current = event.nativeEvent.pageX;
              setPaused(true);
            }}
            onTouchMove={(event) => {
              if (Math.abs(event.nativeEvent.pageX - pressPageX.current) > 12)
                moved.current = true;
            }}
            onTouchEnd={(event) => {
              setPaused(false);
              if (moved.current) return;
              const left = event.nativeEvent.locationX < width * 0.35;
              goTo(left ? itemIndex - 1 : itemIndex + 1);
            }}
          >
            <View style={styles.story}>
              <StoryArt
                storyKey={item.key}
                active={itemIndex === index}
                reduceMotion={reduceMotion}
              />
              <AppText variant="overline" color="primary" align="center">
                Como funciona · {itemIndex + 1} de {STORIES.length}
              </AppText>
              <AppText
                variant="headline"
                align="center"
                accessibilityRole="header"
              >
                {item.title}
              </AppText>
              <AppText variant="body" color="textSecondary" align="center">
                {item.text}
              </AppText>
              <View style={styles.points}>
                {item.points.map((point) => (
                  <AppText key={point} variant="bodySmall" align="center">
                    {point}
                  </AppText>
                ))}
              </View>
            </View>
          </View>
        )}
      />

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        <Button
          label="Começar"
          onPress={onDone}
          iconRight="arrow-forward"
          testID="onboarding-start"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  top: { paddingHorizontal: spacing.lg, gap: spacing.md },
  bars: { flexDirection: "row", gap: spacing.xxs },
  barTrack: {
    flex: 1,
    height: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  barFill: { height: "100%", backgroundColor: colors.primary },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  skip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  story: {
    flex: 1,
    width: "100%",
    maxWidth: sizes.contentMaxWidth,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  points: { gap: spacing.xs, alignItems: "center" },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
