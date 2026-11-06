/**
 * Referência a uma imagem. O app guarda apenas a URI, nunca o conteúdo binário.
 * - `file://`, `content://`, `blob:`: arquivo local escolhido pelo cidadão.
 * - `https://`: arquivo remoto (ex.: Firebase Storage no futuro).
 * - `demo-asset://<chave>`: imagem empacotada com o app para os dados de demonstração.
 */
export interface PhotoRef {
  readonly uri: string;
  readonly width: number | null;
  readonly height: number | null;
}

export const DEMO_ASSET_SCHEME = 'demo-asset://';

export function isDemoAsset(photo: PhotoRef): boolean {
  return photo.uri.startsWith(DEMO_ASSET_SCHEME);
}
