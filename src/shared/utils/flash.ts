/**
 * Mensagens de uso único entre telas (ex.: "avistamento registrado" exibido
 * na tela de detalhes após voltar do formulário).
 */
const messages = new Map<string, string>();

export const flash = {
  set(key: string, message: string): void {
    messages.set(key, message);
  },
  take(key: string): string | null {
    const message = messages.get(key) ?? null;
    messages.delete(key);
    return message;
  },
};
