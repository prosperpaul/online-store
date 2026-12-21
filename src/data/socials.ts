import type { IconType } from 'react-icons';
import {
  FaInstagram,
  FaTiktok,
  FaXTwitter,
  FaFacebookF,
  FaYoutube,
  FaWhatsapp,
} from 'react-icons/fa6';

export type SocialNetwork = 'instagram' | 'tiktok' | 'x' | 'facebook' | 'youtube' | 'whatsapp';

/**
 * The store's real social accounts. Fill in a handle to show that network on
 * the home page and in the footer; leave it empty to hide it.
 * Handles go without the @. WhatsApp takes the full number with country code,
 * digits only (e.g. 2348012345678).
 */
const HANDLES: Record<SocialNetwork, string> = {
  instagram: '',
  tiktok: '',
  x: '',
  facebook: '',
  youtube: '',
  whatsapp: '',
};

const NETWORKS: Record<
  SocialNetwork,
  { label: string; icon: IconType; pitch: string; url: (h: string) => string; show: (h: string) => string }
> = {
  instagram: { label: 'Instagram', icon: FaInstagram, pitch: 'New arrivals and styling', url: (h) => `https://www.instagram.com/${h}`, show: (h) => `@${h}` },
  tiktok: { label: 'TikTok', icon: FaTiktok, pitch: 'Unboxings and quick reviews', url: (h) => `https://www.tiktok.com/@${h}`, show: (h) => `@${h}` },
  x: { label: 'X', icon: FaXTwitter, pitch: 'Drops and deals first', url: (h) => `https://x.com/${h}`, show: (h) => `@${h}` },
  facebook: { label: 'Facebook', icon: FaFacebookF, pitch: 'News and giveaways', url: (h) => `https://www.facebook.com/${h}`, show: (h) => h },
  youtube: { label: 'YouTube', icon: FaYoutube, pitch: 'Product walkthroughs', url: (h) => `https://www.youtube.com/@${h}`, show: (h) => `@${h}` },
  whatsapp: { label: 'WhatsApp', icon: FaWhatsapp, pitch: 'Questions about an order', url: (h) => `https://wa.me/${h}`, show: () => 'Chat with us' },
};

export type SocialLink = { network: SocialNetwork; label: string; icon: IconType; pitch: string; href: string; handle: string };

export function getSocialLinks(): SocialLink[] {
  return (Object.keys(HANDLES) as SocialNetwork[])
    .map((network) => ({ network, handle: HANDLES[network].trim().replace(/^@/, '') }))
    .filter(({ handle }) => handle)
    .map(({ network, handle }) => {
      const n = NETWORKS[network];
      return { network, label: n.label, icon: n.icon, pitch: n.pitch, href: n.url(encodeURIComponent(handle)), handle: n.show(handle) };
    });
}
