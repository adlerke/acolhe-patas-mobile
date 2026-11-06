import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { profileSchema, type ProfileFormValues } from '@/domain';
import { useSession } from '@/features/auth/SessionProvider';
import type { DemoBehaviorSettings } from '@/infrastructure/services/createServices';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  Card,
  ConfirmDialog,
  Divider,
  FeedbackBanner,
  NavRow,
  Screen,
  SectionHeader,
  StatusBadge,
  SwitchRow,
  TextField,
} from '@/shared/components';
import { colors, radii, sizes, spacing } from '@/shared/theme';
import { formatCoordinates, formatDate } from '@/shared/utils/format';

import { usePreferences } from './PreferencesProvider';

const SLOW_LATENCY_MS = 2_500;

export function ProfileScreen() {
  const router = useRouter();
  const services = useServices();
  const { session, signOut, deleteAccount, replaceUser } = useSession();
  const { preferences, update } = usePreferences();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  const user = session?.user;

  const { control, handleSubmit, reset, formState } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: user?.displayName ?? '' },
  });

  if (!user) return null;

  const saveProfile = handleSubmit(async (values) => {
    const result = await services.profiles.updateProfile(user.id, values);
    if (!result.ok) {
      setMessage({ tone: 'error', text: result.error.message });
      return;
    }
    replaceUser(result.value);
    reset({ displayName: result.value.displayName });
    setEditing(false);
    setMessage({ tone: 'success', text: 'Nome atualizado.' });
  });

  const updatePreference = async (patch: Parameters<typeof update>[0]) => {
    const result = await update(patch);
    if (!result.ok) setMessage({ tone: 'error', text: result.error.message });
  };

  const doSignOut = async () => {
    setBusy(true);
    const result = await signOut();
    setBusy(false);
    setConfirmSignOut(false);
    if (!result.ok) setMessage({ tone: 'error', text: result.error.message });
  };

  const doReset = async () => {
    if (!services.demo) return;
    setBusy(true);
    await services.demo.resetData();
    await signOut();
    setBusy(false);
    setConfirmReset(false);
  };

  const initials = user.displayName
    .split(/\s+/)
    .filter((part) => /^[\p{L}]/u.test(part))
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <Screen keyboardAware>
      <View style={styles.stack}>
      <AppText variant="screenTitle" accessibilityRole="header" style={styles.title}>
        Perfil
      </AppText>

      {message ? <FeedbackBanner tone={message.tone} message={message.text} /> : null}

      <Card>
        <View style={styles.identity}>
          <View style={styles.avatar} accessibilityLabel={user.photoUri ? `Foto de ${user.displayName}` : undefined}>
            {user.photoUri ? (
              <Image source={{ uri: user.photoUri }} style={styles.avatarImage} contentFit="cover" />
            ) : (
              <AppText variant="sectionTitle" color="primary">
                {initials || '?'}
              </AppText>
            )}
          </View>
          <View style={styles.flex}>
            <AppText variant="cardTitle">{user.displayName}</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {user.email ?? 'E-mail não informado'}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              Desde {formatDate(user.createdAt)}
            </AppText>
          </View>
        </View>
        <View style={styles.badgeRow}>
          <StatusBadge label="Sessão de demonstração" tone="accent" icon="flask-outline" />
        </View>

        {editing ? (
          <View style={styles.edit}>
            <Controller
              control={control}
              name="displayName"
              render={({ field, fieldState }) => (
                <TextField
                  label="Nome de exibição"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                  autoCapitalize="words"
                />
              )}
            />
            <Button label="Salvar nome" onPress={saveProfile} loading={formState.isSubmitting} compact />
            <Button
              label="Cancelar"
              onPress={() => {
                reset({ displayName: user.displayName });
                setEditing(false);
              }}
              variant="text"
            />
          </View>
        ) : (
          <Button
            label="Editar nome"
            onPress={() => {
              setMessage(null);
              setEditing(true);
            }}
            variant="secondary"
            icon="create-outline"
            compact
            style={styles.editButton}
          />
        )}
      </Card>

      <View style={styles.section}>
        <SectionHeader title="Sua cidade" />
        <Card>
          <NavRow
            icon="business-outline"
            label="Organizações"
            description={
              user.city ? `ONGs em ${user.city.name}` : 'Veja as organizações da sua cidade'
            }
            onPress={() => router.push('/organizations')}
          />
          <Divider />
          <NavRow
            icon="paw-outline"
            label="Patas acolhidas"
            description="Animais que você ajudou a resgatar"
            onPress={() => router.push('/achievements')}
          />
          <Divider />
          <NavRow
            icon="information-circle-outline"
            label="Sobre"
            description="Termos, privacidade e dados da empresa"
            onPress={() => router.push('/about')}
          />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Minhas informações" />
        <Card>
          <NavRow
            icon="folder-open-outline"
            label="Minhas ocorrências"
            description="Registros feitos por você e animais que você avistou"
            onPress={() => router.navigate('/occurrences')}
          />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Preferências" />
        <Card>
          <SwitchRow
            label="Solicitar localização automaticamente"
            description="Ao abrir a etapa de localização, pedir a posição atual sem precisar tocar no botão."
            value={preferences.autoRequestLocation}
            onChange={(value) => void updatePreference({ autoRequestLocation: value })}
          />
        </Card>
      </View>

      {services.demo ? <DemoSection onReset={() => setConfirmReset(true)} /> : null}

      <View style={styles.section}>
        <SectionHeader title="Sobre esta versão" />
        <Card tone="muted">
          <AppText variant="bodySmall" color="textSecondary">
            Versão de demonstração do aplicativo Acolhe Patas. Não há autenticação real: a sessão identifica você apenas
            neste aparelho. Os dados ficam salvos localmente e não são compartilhados com outras pessoas ou
            organizações.
          </AppText>
        </Card>
      </View>

      <Button label="Sair da sessão" onPress={() => setConfirmSignOut(true)} variant="danger" icon="log-out-outline" />
      <Button label="Excluir minha conta" onPress={() => setConfirmDelete(true)} variant="text" icon="trash-outline" />
      </View>

      <ConfirmDialog
        visible={confirmSignOut}
        title="Sair da sessão?"
        message="Seus registros continuam salvos neste aparelho. Para voltar, entre novamente com o mesmo e-mail."
        confirmLabel="Sair"
        destructive
        loading={busy}
        onConfirm={doSignOut}
        onCancel={() => setConfirmSignOut(false)}
      />
      <ConfirmDialog
        visible={confirmDelete}
        title="Excluir a conta?"
        message="Seu nome, e-mail, telefone e foto saem do perfil. Os registros de animais permanecem, sem identificar você. Essa ação não pode ser desfeita."
        confirmLabel="Excluir conta"
        destructive
        loading={busy}
        onConfirm={async () => {
          setBusy(true);
          const result = await deleteAccount();
          setBusy(false);
          setConfirmDelete(false);
          if (!result.ok) setMessage({ tone: 'error', text: result.error.message });
        }}
        onCancel={() => setConfirmDelete(false)}
      />
      <ConfirmDialog
        visible={confirmReset}
        title="Restaurar dados de demonstração?"
        message="Todas as ocorrências e avistamentos criados neste aparelho serão apagados, os dados fictícios iniciais serão recriados e a sessão será encerrada."
        confirmLabel="Restaurar e sair"
        destructive
        loading={busy}
        onConfirm={doReset}
        onCancel={() => setConfirmReset(false)}
      />
    </Screen>
  );
}

function DemoSection({ onReset }: { onReset: () => void }) {
  const { demo } = useServices();
  const [settings, setSettings] = useState<DemoBehaviorSettings | null>(demo?.getBehavior() ?? null);

  useEffect(() => demo?.subscribe(setSettings), [demo]);

  if (!demo || !settings) return null;

  return (
    <View style={styles.section}>
      <SectionHeader title="Modo demonstração" />
      <Card>
        <View style={styles.demo}>
        <AppText variant="caption" color="textSecondary">
          Ferramentas para testar os estados do aplicativo. Afetam apenas este aparelho.
        </AppText>
        <SwitchRow
          label="Simular falha ao carregar"
          description="Listas e detalhes passam a exibir o estado de erro."
          value={settings.failReads}
          onChange={(value) => demo.updateBehavior({ failReads: value })}
        />
        <Divider />
        <SwitchRow
          label="Simular falha ao salvar"
          description="Novos registros e avistamentos falham, preservando os dados preenchidos."
          value={settings.failWrites}
          onChange={(value) => demo.updateBehavior({ failWrites: value })}
        />
        <Divider />
        <SwitchRow
          label="Simular conexão lenta"
          description="Aumenta o tempo de resposta para observar os estados de carregamento."
          value={settings.latencyMs >= SLOW_LATENCY_MS}
          onChange={(value) => demo.updateBehavior({ latencyMs: value ? SLOW_LATENCY_MS : 450 })}
        />
        <Divider />
        <SwitchRow
          label="Simular API de campanhas vazia"
          description="Oculta o atalho de campanhas na inicial e deixa o botão de denúncia em largura total."
          value={settings.emptyCampaigns}
          onChange={(value) => demo.updateBehavior({ emptyCampaigns: value })}
        />
        <Divider />
        <AppText variant="caption" color="textSecondary" style={styles.reference}>
          Os registros fictícios ficam em torno de {formatCoordinates(demo.referencePoint)} (Aclimação, São Paulo). Para
          ver possíveis correspondências por proximidade, informe coordenadas próximas a esse ponto na etapa de
          localização.
        </AppText>
        <Button label="Restaurar dados de demonstração" onPress={onReset} variant="secondary" icon="refresh" compact />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  title: { paddingTop: spacing.md },
  flex: { flex: 1 },
  identity: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  badgeRow: { marginTop: spacing.sm },
  edit: { gap: spacing.xs, marginTop: spacing.md },
  editButton: { marginTop: spacing.md },
  section: { gap: spacing.sm },
  reference: { paddingVertical: spacing.xs },
  demo: { gap: spacing.xxs },
});
