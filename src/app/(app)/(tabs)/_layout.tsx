import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router/js-tabs";
import type { ComponentProps } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LogoSymbol } from "@/shared/components";
import { TabSceneProvider } from "@/shared/hooks/useScrollBottomPadding";
import { colors, fontFamilies, iconSizes, spacing } from "@/shared/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

function tabIcon(active: IconName, inactive: IconName) {
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <View style={styles.iconWrap}>
        <View style={[styles.indicator, focused && styles.indicatorActive]} />
        <Ionicons
          name={focused ? active : inactive}
          size={iconSizes.lg}
          color={focused ? colors.primary : colors.textSecondary}
        />
      </View>
    );
  }
  return TabIcon;
}

function HomeTabIcon({ focused }: { focused: boolean }) {
  return (
    <View style={styles.iconWrap}>
      <View style={[styles.indicator, focused && styles.indicatorActive]} />
      <View style={!focused ? styles.logoIdle : undefined}>
        <LogoSymbol size={28} />
      </View>
    </View>
  );
}

const TAB_BAR_CONTENT_HEIGHT = 49;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const tabBarBottom = insets.bottom + spacing.xxs;

  return (
    <TabSceneProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: styles.label,
          tabBarStyle: [
            styles.bar,
            {
              paddingBottom: tabBarBottom,
              height: TAB_BAR_CONTENT_HEIGHT + tabBarBottom,
            },
          ],
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Início",
            tabBarLabel: () => null,
            tabBarAccessibilityLabel: "Acolhe Patas",
            tabBarIcon: HomeTabIcon,
          }}
        />
        <Tabs.Screen
          name="occurrences"
          options={{
            title: "Ocorrências",
            tabBarIcon: tabIcon("folder-open", "folder-open-outline"),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Perfil",
            tabBarIcon: tabIcon("person", "person-outline"),
          }}
        />
      </Tabs>
    </TabSceneProvider>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    paddingTop: spacing.xxs,
  },
  label: { fontFamily: fontFamilies.medium, fontSize: 12 },
  iconWrap: { alignItems: "center" },
  indicator: {
    width: 16,
    height: 3,
    borderRadius: 2,
    marginBottom: 2,
    backgroundColor: "transparent",
  },
  indicatorActive: { backgroundColor: colors.accent },
  logoIdle: { opacity: 0.55 },
});
