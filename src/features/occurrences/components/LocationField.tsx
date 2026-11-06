import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { isValidLatitude, isValidLongitude, LIMITS, type GeoLocation } from '@/domain';
import {
  geocodeAddress,
  openAppSettings,
  requestCurrentLocation,
  supportsGeocoding,
} from '@/infrastructure/device/location';
import { AppText, Button, Card, FeedbackBanner, Icon, TextField } from '@/shared/components';
import { colors, radii, spacing } from '@/shared/theme';
import { formatAccuracy, formatCoordinates, parseDecimal } from '@/shared/utils/format';

import { locationSourceLabels } from '../labels';

export interface LocationFieldProps {
  readonly value: GeoLocation | null;
  readonly onChange: (value: GeoLocation | null) => void;
  readonly error?: string;
  readonly justification: string;
  readonly autoRequest?: boolean;
  readonly descriptionLabel?: string;
}

type LocationError = { message: string; permission: boolean } | null;

/**
 * Campo de localização: posição atual (com permissão), referência textual,
 * busca por endereço e coordenadas manuais. Nunca preenche um local presumido.
 */
export function LocationField({
  value,
  onChange,
  error,
  justification,
  autoRequest = false,
  descriptionLabel = 'Referência do local',
}: LocationFieldProps) {
  const [requesting, setRequesting] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [locationError, setLocationError] = useState<LocationError>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [latText, setLatText] = useState('');
  const [lngText, setLngText] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const autoRequested = useRef(false);

  const description = value?.description ?? '';

  const fillWithDeviceLocation = async () => {
    setRequesting(true);
    setLocationError(null);
    const result = await requestCurrentLocation();
    setRequesting(false);
    if (!result.ok) {
      setLocationError({ message: result.error.message, permission: result.error.code === 'permission_denied' });
      return;
    }
    // Preserva a referência já digitada pelo cidadão, se houver.
    onChange({ ...result.value, description: description.trim() ? description : result.value.description });
  };

  useEffect(() => {
    if (autoRequest && !value && !autoRequested.current) {
      autoRequested.current = true;
      void fillWithDeviceLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRequest]);

  const changeDescription = (text: string) => {
    if (!value) {
      onChange(text.length > 0 ? { coordinates: null, description: text, accuracyMeters: null, source: 'manual' } : null);
      return;
    }
    if (!value.coordinates && text.length === 0) {
      onChange(null);
      return;
    }
    onChange({ ...value, description: text });
  };

  const searchAddress = async () => {
    if (description.trim().length < 3) {
      setLocationError({ message: 'Digite um endereço ou referência para buscar.', permission: false });
      return;
    }
    setGeocoding(true);
    setLocationError(null);
    const result = await geocodeAddress(description.trim());
    setGeocoding(false);
    if (!result.ok) {
      setLocationError({ message: result.error.message, permission: false });
      return;
    }
    onChange({ coordinates: result.value, description: description.trim(), accuracyMeters: null, source: 'address' });
  };

  const applyManual = () => {
    const latitude = parseDecimal(latText);
    const longitude = parseDecimal(lngText);
    if (latitude === null || !isValidLatitude(latitude)) {
      setManualError('Latitude inválida. Use um número entre -90 e 90 (ex.: -23,5717).');
      return;
    }
    if (longitude === null || !isValidLongitude(longitude)) {
      setManualError('Longitude inválida. Use um número entre -180 e 180 (ex.: -46,6297).');
      return;
    }
    setManualError(null);
    setManualOpen(false);
    onChange({
      coordinates: { latitude, longitude },
      description: description.trim() ? description : null,
      accuracyMeters: null,
      source: 'manual',
    });
  };

  return (
    <View style={styles.container}>
      <AppText variant="bodySmall" color="textSecondary">
        {justification}
      </AppText>

      {value ? <SelectedLocation value={value} onClear={() => onChange(null)} /> : null}

      <Button
        label={value?.source === 'device' ? 'Atualizar localização atual' : 'Usar minha localização atual'}
        loadingLabel="Obtendo localização…"
        onPress={fillWithDeviceLocation}
        loading={requesting}
        variant="secondary"
        icon="locate-outline"
      />

      {locationError ? (
        <FeedbackBanner
          tone="warning"
          message={locationError.message}
          action={
            locationError.permission ? (
              <Button
                label="Abrir configurações"
                onPress={() => void openAppSettings()}
                variant="text"
                compact
              />
            ) : undefined
          }
        />
      ) : null}

      <TextField
        label={descriptionLabel}
        value={description}
        onChangeText={changeDescription}
        placeholder="Ex.: em frente à padaria, perto do ponto de ônibus"
        helper="Descreva o local para ajudar quem for procurar o animal."
        maxLength={LIMITS.locationDescription}
        error={error}
      />

      <View style={styles.inlineActions}>
        {supportsGeocoding ? (
          <Button
            label="Buscar este endereço"
            accessibilityHint="Procura as coordenadas da referência informada."
            onPress={searchAddress}
            loading={geocoding}
            variant="text"
            icon="search-outline"
            compact
          />
        ) : null}
        <Button
          label={manualOpen ? 'Ocultar coordenadas' : 'Digitar coordenadas'}
          accessibilityHint="Permite informar latitude e longitude manualmente."
          onPress={() => setManualOpen((open) => !open)}
          variant="text"
          icon={manualOpen ? 'chevron-up' : 'create-outline'}
          compact
        />
      </View>

      {manualOpen ? (
        <Card tone="muted">
          <View style={styles.manual}>
            <View style={styles.manualRow}>
              <View style={styles.flex}>
                <TextField
                  label="Latitude"
                  value={latText}
                  onChangeText={setLatText}
                  keyboardType="numbers-and-punctuation"
                  placeholder="-23,5717"
                />
              </View>
              <View style={styles.flex}>
                <TextField
                  label="Longitude"
                  value={lngText}
                  onChangeText={setLngText}
                  keyboardType="numbers-and-punctuation"
                  placeholder="-46,6297"
                />
              </View>
            </View>
            {manualError ? <FeedbackBanner tone="error" message={manualError} /> : null}
            <Button label="Aplicar coordenadas" onPress={applyManual} compact icon="checkmark" />
          </View>
        </Card>
      ) : null}
    </View>
  );
}

function SelectedLocation({ value, onClear }: { value: GeoLocation; onClear: () => void }) {
  return (
    <View style={styles.selected} accessible accessibilityLabel="Localização escolhida">
      <View style={styles.selectedIcon}>
        <Icon name="location" color="onPrimary" />
      </View>
      <View style={styles.flex}>
        <AppText variant="label" color="primary">
          Localização escolhida
        </AppText>
        <AppText variant="body">{value.description?.trim() || 'Sem referência textual'}</AppText>
        <AppText variant="caption" color="textSecondary">
          {value.coordinates ? formatCoordinates(value.coordinates) : 'Sem coordenadas — apenas referência textual'}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {locationSourceLabels[value.source]}
          {value.accuracyMeters !== null ? ` · ${formatAccuracy(value.accuracyMeters)}` : ''}
        </AppText>
      </View>
      <Button label="Limpar" onPress={onClear} variant="text" compact />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  flex: { flex: 1 },
  inlineActions: { gap: spacing.xxs, alignItems: 'flex-start', marginTop: -spacing.xs },
  manual: { gap: spacing.sm },
  manualRow: { flexDirection: 'row', gap: spacing.sm },
  selected: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.primarySubtle,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    alignItems: 'flex-start',
  },
  selectedIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
