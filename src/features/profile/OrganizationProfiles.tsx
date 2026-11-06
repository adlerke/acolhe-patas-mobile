import { Image } from 'expo-image';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import type { PublicOrganization } from '@/domain';
import { AppText, Card, Icon, type IconName } from '@/shared/components';
import { colors, radii, spacing } from '@/shared/theme';

function placeLabel(organization: PublicOrganization): string {
  return [organization.cityName, organization.stateCode].filter(Boolean).join(' — ');
}

function socialHref(kind: 'instagram' | 'facebook' | 'whatsapp', value: string): string {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (kind === 'instagram') return `https://instagram.com/${trimmed.replace(/^@/, '')}`;
  if (kind === 'facebook') return `https://facebook.com/${trimmed.replace(/^@/, '')}`;
  const digits = trimmed.replace(/\D/g, '');
  const withCountry = digits.startsWith('55') ? digits : `55${digits}`;
  return `https://wa.me/${withCountry}`;
}

function phoneHref(value: string): string {
  const trimmed = value.trim();
  if (trimmed.toLowerCase().startsWith('tel:')) return trimmed;
  return `tel:${trimmed.replace(/[^\d+]/g, '')}`;
}

async function openUrl(href: string) {
  const supported = await Linking.canOpenURL(href);
  if (supported) await Linking.openURL(href);
}

function OrgLogo({ organization, size }: { organization: PublicOrganization; size: number }) {
  return (
    <View style={[styles.logo, { width: size, height: size, borderRadius: size > 64 ? radii.lg : radii.md }]}>
      {organization.logoUri ? (
        <Image source={{ uri: organization.logoUri }} style={styles.logoImage} contentFit="contain" />
      ) : (
        <AppText variant={size > 64 ? 'screenTitle' : 'cardTitle'} color="primary">
          {organization.name.charAt(0).toUpperCase()}
        </AppText>
      )}
    </View>
  );
}

export function OrganizationSummaryCard({
  organization,
  onPress,
}: {
  organization: PublicOrganization;
  onPress: () => void;
}) {
  const place = placeLabel(organization);
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={organization.name}
      accessibilityHint={place ? `Abre o perfil. ${place}` : 'Abre o perfil da organização'}
    >
      <View style={styles.summary}>
        <OrgLogo organization={organization} size={48} />
        <View style={styles.flex}>
          <AppText variant="bodyMedium">{organization.name}</AppText>
          {place ? (
            <AppText variant="caption" color="textSecondary">
              {place}
            </AppText>
          ) : null}
        </View>
        <Icon name="chevron-forward" size="md" color="textSecondary" />
      </View>
    </Card>
  );
}

export function OrganizationProfileDetails({ organization }: { organization: PublicOrganization }) {
  const place = placeLabel(organization);
  const facts: { icon: IconName; label: string; value: string }[] = [];
  if (organization.responsibleName) {
    facts.push({ icon: 'person-outline', label: 'Responsável', value: organization.responsibleName });
  }
  if (organization.addressLine) {
    facts.push({ icon: 'location-outline', label: 'Endereço', value: organization.addressLine });
  }
  const links: { icon: IconName; label: string; value: string; href: string }[] = [];
  if (organization.phone) {
    links.push({ icon: 'call-outline', label: 'Telefone', value: organization.phone, href: phoneHref(organization.phone) });
  }
  if (organization.instagram) {
    links.push({
      icon: 'logo-instagram',
      label: 'Instagram',
      value: organization.instagram,
      href: socialHref('instagram', organization.instagram),
    });
  }
  if (organization.facebook) {
    links.push({
      icon: 'logo-facebook',
      label: 'Facebook',
      value: organization.facebook,
      href: socialHref('facebook', organization.facebook),
    });
  }
  if (organization.whatsapp) {
    links.push({
      icon: 'logo-whatsapp',
      label: 'WhatsApp',
      value: organization.whatsapp,
      href: socialHref('whatsapp', organization.whatsapp),
    });
  }

  return (
    <View style={styles.profile}>
      <View style={styles.identity}>
        <OrgLogo organization={organization} size={88} />
        <AppText variant="screenTitle" align="center">
          {organization.name}
        </AppText>
        {place ? (
          <AppText variant="bodySmall" color="textSecondary" align="center">
            {place}
          </AppText>
        ) : null}
      </View>

      {facts.length > 0 ? (
        <Card>
          <View style={styles.block}>
            {facts.map((fact) => (
              <DetailRow key={fact.label} icon={fact.icon} label={fact.label} value={fact.value} />
            ))}
          </View>
        </Card>
      ) : null}

      {links.length > 0 ? (
        <Card>
          <View style={styles.block}>
            {links.map((link) => (
              <LinkRow key={link.label} icon={link.icon} label={link.label} value={link.value} onPress={() => void openUrl(link.href)} />
            ))}
          </View>
        </Card>
      ) : null}

      {facts.length === 0 && links.length === 0 ? (
        <AppText variant="bodySmall" color="textSecondary" align="center">
          Esta organização ainda não publicou telefone, endereço ou redes.
        </AppText>
      ) : null}
    </View>
  );
}

function DetailRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Icon name={icon} size="md" color="primary" />
      <View style={styles.flex}>
        <AppText variant="caption" color="textSecondary">
          {label}
        </AppText>
        <AppText variant="body">{value}</AppText>
      </View>
    </View>
  );
}

function LinkRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: IconName;
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon name={icon} size="md" color="primary" />
      <View style={styles.flex}>
        <AppText variant="caption" color="textSecondary">
          {label}
        </AppText>
        <AppText variant="bodyMedium" color="primary" style={styles.linkValue}>
          {value}
        </AppText>
      </View>
      <Icon name="open-outline" size="sm" color="primary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  profile: { gap: spacing.lg },
  identity: { alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1 },
  block: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pressed: { opacity: 0.7 },
  linkValue: { textDecorationLine: 'underline' },
  logo: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: { width: '100%', height: '100%' },
});
