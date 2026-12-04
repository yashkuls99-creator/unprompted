import type { ImageMetadata } from 'astro';
import siteData from '../data/site.json';
import portfolioData from '../data/portfolio.json';

export const site = siteData;

/** Placeholder entries are visible in `npm run dev` only (or with SHOW_PLACEHOLDERS=true). */
export const showPlaceholders =
  import.meta.env.DEV || (typeof process !== 'undefined' && process.env.SHOW_PLACEHOLDERS === 'true');

export type PortfolioType = 'ugc' | 'instagram';

export interface PortfolioItem {
  id: string;
  brandName: string;
  campaignTitle?: string;
  portfolioType: PortfolioType;
  thumbnail: string;
  videoUrl?: string;
  instagramUrl?: string;
  driveUrl?: string;
  externalUrl?: string;
  category?: string;
  featured?: boolean;
  displayOrder?: number;
  placeholder?: boolean;
}

/** Every image inside src/assets, so data files can refer to them by path. */
const assetImages = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/**/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true },
);

/**
 * Resolves an image path from the data files.
 * - "thumbnails/my-video.jpg" → optimised local image from src/assets
 * - "https://…"               → used as-is (e.g. a Cloudinary thumbnail)
 */
export function resolveImage(path?: string): ImageMetadata | string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path;
  const clean = path.replace(/^\.?\/?(src\/)?(assets\/)?/, '');
  const hit = assetImages[`../assets/${clean}`];
  if (!hit) {
    console.warn(`[content] Image not found in src/assets: "${path}"`);
    return undefined;
  }
  return hit.default;
}

export function getPortfolio(type: PortfolioType): PortfolioItem[] {
  return (portfolioData.items as PortfolioItem[])
    .filter((item) => item.portfolioType === type)
    .filter((item) => showPlaceholders || !item.placeholder)
    .sort(
      (a, b) =>
        Number(!!b.featured) - Number(!!a.featured) ||
        (a.displayOrder ?? 999) - (b.displayOrder ?? 999),
    );
}

export interface Brand {
  name: string;
  logo?: string;
  url?: string;
  placeholder?: boolean;
}

export function getBrands(): Brand[] {
  const brands = (site.brands as Brand[]).filter((b) => b.name);
  if (brands.length || !showPlaceholders) return brands;
  return Array.from({ length: 6 }, (_, i) => ({ name: `Brand logo ${i + 1}`, placeholder: true }));
}

/** Contact links — each is undefined when not configured, so it can be hidden. */
export function getContact() {
  const c = site.contact;
  const digits = (v: string) => v.replace(/[^\d]/g, '');
  const phoneDigits = digits(c.phone);
  const waDigits = digits(c.whatsapp);
  return {
    email: c.email ? { value: c.email, href: `mailto:${c.email}` } : undefined,
    phone: phoneDigits
      ? { value: c.phoneDisplay || c.phone, href: `tel:+${phoneDigits}` }
      : undefined,
    whatsapp: waDigits
      ? {
          value: c.phoneDisplay && digits(c.phoneDisplay) === waDigits ? c.phoneDisplay : `+${waDigits}`,
          href: `https://wa.me/${waDigits}${c.whatsappMessage ? `?text=${encodeURIComponent(c.whatsappMessage)}` : ''}`,
        }
      : undefined,
    instagram: site.instagram.url
      ? { value: `@${site.instagram.handle}`, href: site.instagram.url }
      : undefined,
  };
}

/** Where a card should send people when the video can't be played on-site. */
export function externalFallback(item: PortfolioItem) {
  if (item.instagramUrl) return { href: item.instagramUrl, label: 'Watch on Instagram' };
  if (item.driveUrl) return { href: item.driveUrl, label: 'Watch on Google Drive' };
  if (item.externalUrl) return { href: item.externalUrl, label: 'Watch video' };
  return undefined;
}
