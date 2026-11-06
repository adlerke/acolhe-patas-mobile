import { fail, type Result } from '@/domain';

export interface MockBehaviorSettings {
  /** Atraso simulado de rede, em milissegundos. */
  readonly latencyMs: number;
  readonly failReads: boolean;
  readonly failWrites: boolean;
  /** Simula API de campanhas sem resultados (botão de denúncia ocupa a largura inteira). */
  readonly emptyCampaigns: boolean;
}

export const DEFAULT_MOCK_BEHAVIOR: MockBehaviorSettings = {
  latencyMs: 450,
  failReads: false,
  failWrites: false,
  emptyCampaigns: false,
};

type Listener = (settings: MockBehaviorSettings) => void;

/**
 * Controla o comportamento dos repositórios mockados (latência e falhas
 * simuladas), permitindo exercitar estados de carregamento e erro.
 */
export class MockRuntime {
  private settings: MockBehaviorSettings;
  private readonly listeners = new Set<Listener>();

  constructor(initial: Partial<MockBehaviorSettings> = {}) {
    this.settings = { ...DEFAULT_MOCK_BEHAVIOR, ...initial };
  }

  getSettings(): MockBehaviorSettings {
    return this.settings;
  }

  update(patch: Partial<MockBehaviorSettings>): void {
    this.settings = { ...this.settings, ...patch };
    this.listeners.forEach((listener) => listener(this.settings));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private async delay(): Promise<void> {
    const { latencyMs } = this.settings;
    if (latencyMs <= 0) return;
    await new Promise((resolve) => setTimeout(resolve, latencyMs));
  }

  /** Executa uma leitura simulando latência e, se ativado, falha. */
  async read<T>(operation: () => Promise<Result<T>>): Promise<Result<T>> {
    await this.delay();
    if (this.settings.failReads) {
      return fail('network', 'Não foi possível carregar as informações agora. Verifique a conexão e tente novamente.');
    }
    return guard(operation);
  }

  /** Executa uma gravação simulando latência e, se ativado, falha. */
  async write<T>(operation: () => Promise<Result<T>>): Promise<Result<T>> {
    await this.delay();
    if (this.settings.failWrites) {
      return fail('network', 'Não foi possível salvar agora. Seus dados foram mantidos — tente novamente em instantes.');
    }
    return guard(operation);
  }
}

async function guard<T>(operation: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await operation();
  } catch (cause) {
    return fail('storage', 'Ocorreu um erro inesperado ao acessar os dados do aparelho.', cause);
  }
}
