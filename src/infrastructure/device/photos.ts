import * as ImagePicker from 'expo-image-picker';

import { fail, ok, type PhotoRef, type Result } from '@/domain';

export type PhotoSource = 'camera' | 'library';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.7,
  exif: false,
};

/** Retorna `ok(null)` quando o cidadão cancela a escolha. */
export async function pickPhoto(source: PhotoSource): Promise<Result<PhotoRef | null>> {
  try {
    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        return fail(
          'permission_denied',
          'Sem permissão para usar a câmera. Libere o acesso nas configurações ou escolha uma foto da galeria.',
        );
      }
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);

    if (result.canceled) return ok(null);
    const asset = result.assets[0];
    if (!asset) return ok(null);

    return ok({ uri: asset.uri, width: asset.width || null, height: asset.height || null });
  } catch (cause) {
    return fail('unknown', 'Não foi possível abrir a câmera ou a galeria. Tente novamente.', cause);
  }
}
