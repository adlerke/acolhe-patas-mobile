import { createTestServices } from './helpers';

describe('email auth mock', () => {
  it('pede o perfil depois do cadastro e restaura a sessão no próximo acesso', async () => {
    const services = createTestServices({ prefix: 'AUTH' });
    const email = 'pessoa@exemplo.com';
    const password = 'segredo';

    const created = await services.auth.signUpWithEmail(email, password);
    expect(created.ok && created.value.status).toBe('needs_profile');

    const pending = await services.auth.getPendingEmail();
    expect(pending.ok && pending.value).toBe(email);

    const unfinished = await services.auth.getCurrentSession();
    expect(unfinished.ok && unfinished.value).toBeNull();

    const session = await services.auth.completeRegistration({
      displayName: 'Teste',
      photo: null,
    });
    expect(session.ok).toBe(true);
    if (session.ok) {
      expect(session.value.user.displayName).toBe('Teste');
      expect(session.value.user.email).toBe(email);
      expect(session.value.user.phone).toBeNull();
      expect(session.value.kind).toBe('email');
    }

    const after = await services.auth.getPendingEmail();
    expect(after.ok && after.value).toBeNull();

    const signedOut = await services.auth.signOut();
    expect(signedOut.ok).toBe(true);

    const wrong = await services.auth.signInWithEmail(email, 'errada1');
    expect(wrong.ok).toBe(false);

    const signedIn = await services.auth.signInWithEmail(email, password);
    expect(signedIn.ok && signedIn.value.status).toBe('ready');

    const restored = await services.auth.getCurrentSession();
    expect(restored.ok && restored.value?.user.email).toBe(email);
  });

  it('não revela se o e-mail existe ao redefinir a senha', async () => {
    const services = createTestServices({ prefix: 'AUTH-RESET' });
    const reset = await services.auth.sendPasswordReset('ninguem@exemplo.com');
    expect(reset.ok).toBe(true);
  });
});
