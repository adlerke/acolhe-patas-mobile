import { Linking } from 'react-native';

/** Abre o link no app correspondente ou no navegador. Retorna false quando o sistema recusa. */
export async function openExternalUrl(href: string): Promise<boolean> {
  try {
    await Linking.openURL(href);
    return true;
  } catch {
    return false;
  }
}
