/*
 * The site photographs and their credits, read from public/credits.json (the
 * same file the Sources page lists), with the original title and a Polish
 * one for the Polish pages. Each image exists in three widths as AVIF,
 * WebP and JPEG in public/images.
 */

import credits from '@public/credits.json';
import type { Locale } from '@/i18n';

export interface SiteImage {
  id: string;
  title: string;
  titlePl: string;
  author: string;
  source: string;
  licence: string;
  licencePl?: string;
  licenceUrl: string;
  position: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
}

export const IMAGES = credits.images as SiteImage[];

export function imageById(id: string): SiteImage {
  const found = IMAGES.find((image) => image.id === id);
  if (!found) throw new Error(`Unknown image: ${id}`);
  return found;
}

export function imageTitle(image: SiteImage, locale: Locale): string {
  return locale === 'pl' ? image.titlePl : image.title;
}

export function imageLicence(image: SiteImage, locale: Locale): string {
  return locale === 'pl' ? (image.licencePl ?? image.licence) : image.licence;
}

export const IMAGE_WIDTHS = [640, 1024, 1600] as const;

export function imageSrcset(id: string, extension: 'avif' | 'webp' | 'jpg'): string {
  return IMAGE_WIDTHS.map((width) => `/images/${id}-${width}.${extension} ${width}w`).join(', ');
}
