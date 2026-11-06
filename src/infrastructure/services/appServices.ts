import { asyncStorageStore } from '../storage/asyncStorageStore';
import { createServices, resolveBackend } from './createServices';

/** Instância usada pelo app. Testes criam as próprias instâncias com `createServices`. */
export const appServices = createServices({
  backend: resolveBackend(process.env.EXPO_PUBLIC_DATA_BACKEND),
  store: asyncStorageStore,
});
