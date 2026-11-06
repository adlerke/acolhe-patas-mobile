import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { colors } from '@/shared/theme';

/** Abre o link em aba in-app (Custom Tabs / Safari modal), sem mandar para o app do navegador. */
export async function openInAppBrowser(href: string): Promise<void> {
  await WebBrowser.openBrowserAsync(href, {
    enableBarCollapsing: true,
    ...(Platform.OS === 'android'
      ? {
          createTask: false,
          showTitle: true,
          toolbarColor: colors.background,
        }
      : {
          presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
          controlsColor: colors.primary,
        }),
  });
}
