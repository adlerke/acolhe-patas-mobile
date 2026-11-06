import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { AppError, Result } from '@/domain';

export type AsyncResource<T> =
  | { readonly status: 'loading'; readonly data: T | null; readonly error: null }
  | { readonly status: 'success'; readonly data: T; readonly error: null }
  | { readonly status: 'error'; readonly data: T | null; readonly error: AppError };

export interface AsyncResourceControls {
  /** Volta ao estado de carregamento (mantendo dados já exibidos) e busca novamente. */
  reload: () => void;
  /** Busca novamente exibindo o indicador de "puxar para atualizar". */
  refresh: () => void;
  readonly refreshing: boolean;
}

interface Options {
  /** Recarrega silenciosamente sempre que a tela volta a ficar em foco. */
  readonly refetchOnFocus?: boolean;
}

/**
 * Carrega dados de um caso de uso que retorna `Result`, expondo os estados de
 * carregamento, sucesso e erro de forma uniforme para as telas.
 */
export function useAsyncResource<T>(
  loader: () => Promise<Result<T>>,
  deps: readonly unknown[],
  options: Options = {},
): AsyncResource<T> & AsyncResourceControls {
  const [state, setState] = useState<AsyncResource<T>>({ status: 'loading', data: null, error: null });
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);
  const loaderRef = useRef(loader);
  const hasLoaded = useRef(false);

  useEffect(() => {
    loaderRef.current = loader;
  });

  const fetchNow = useCallback(() => {
    const id = ++requestId.current;
    loaderRef
      .current()
      .then((result) => {
        if (id !== requestId.current) return;
        hasLoaded.current = true;
        setState((prev) =>
          result.ok
            ? { status: 'success', data: result.value, error: null }
            : { status: 'error', data: prev.data, error: result.error },
        );
      })
      .catch((cause: unknown) => {
        if (id !== requestId.current) return;
        setState((prev) => ({
          status: 'error',
          data: prev.data,
          error: { code: 'unknown', message: 'Algo deu errado ao carregar. Tente novamente.', cause },
        }));
      })
      .finally(() => {
        if (id === requestId.current) setRefreshing(false);
      });
  }, []);

  useEffect(() => {
    hasLoaded.current = false;
    fetchNow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useFocusEffect(
    useCallback(() => {
      if (options.refetchOnFocus && hasLoaded.current) fetchNow();
    }, [options.refetchOnFocus, fetchNow]),
  );

  const reload = useCallback(() => {
    setState((prev) => ({ status: 'loading', data: prev.data, error: null }));
    fetchNow();
  }, [fetchNow]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchNow();
  }, [fetchNow]);

  return { ...state, reload, refresh, refreshing };
}
