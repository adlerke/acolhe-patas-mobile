export type SocialKind = 'instagram' | 'facebook' | 'whatsapp';

/** Só dígitos, com DDI do Brasil quando o número veio só com DDD. */
export function whatsappDigits(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
}

export function instagramHandle(value: string): string {
  const trimmed = value.trim();
  const fromUrl = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^/?#]+)/i);
  return (fromUrl?.[1] ?? trimmed).replace(/^@/, '');
}

export function socialHref(kind: SocialKind, value: string): string {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (kind === 'instagram') return `https://instagram.com/${instagramHandle(trimmed)}`;
  if (kind === 'facebook') return `https://facebook.com/${trimmed.replace(/^@/, '')}`;
  return `https://wa.me/${whatsappDigits(trimmed)}`;
}

export function phoneHref(value: string): string {
  const trimmed = value.trim();
  if (trimmed.toLowerCase().startsWith('tel:')) return trimmed;
  return `tel:${trimmed.replace(/[^\d+]/g, '')}`;
}

export function adoptionWhatsappMessage(name: string, id: string): string {
  return `Olá! Vi o perfil de adoção de ${name} (ID ${id}) no Acolhe Patas e tenho interesse em adotar.`;
}

/** Abre a conversa no WhatsApp já com a mensagem sobre o animal. */
export function whatsappAdoptionHref(phone: string, name: string, id: string): string {
  return `https://wa.me/${whatsappDigits(phone)}?text=${encodeURIComponent(adoptionWhatsappMessage(name, id))}`;
}

export function instagramProfileHref(value: string): string {
  return `https://instagram.com/${instagramHandle(value)}`;
}
