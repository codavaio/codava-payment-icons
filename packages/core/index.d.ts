import type { PaymentIconName } from './names.js';

export type { PaymentIconName };
export type PaymentIconFormat = 'svg' | 'webp' | 'png';
export type PaymentIconSize = 32 | 64 | 128 | 256 | 512;

export interface PaymentIcon {
  slug: PaymentIconName;
  name: { en: string; ar: string };
  region: string;
  category: string;
  path: string;
  formats: PaymentIconFormat[];
  status: 'active' | 'legacy';
  replaced_by: PaymentIconName | null;
  aliases: string[];
  keywords: { en: string[]; ar: string[] };
  trademark: boolean;
}

export interface UrlOptions {
  format?: PaymentIconFormat;
  /** Display size in CSS pixels; rounded up to the nearest available raster size. */
  size?: number;
  baseUrl?: string;
}

export declare const icons: readonly PaymentIcon[];
export declare const version: string;
export declare const RASTER_SIZES: readonly PaymentIconSize[];
export declare const DEFAULT_BASE_URL: string;

export declare function getIcon(name: PaymentIconName | (string & {})): PaymentIcon | undefined;
export declare function rasterSizeFor(size: number): PaymentIconSize;
export declare function iconPath(name: PaymentIconName | (string & {}), options?: Omit<UrlOptions, 'baseUrl'>): string;
export declare function iconUrl(name: PaymentIconName | (string & {}), options?: UrlOptions): string;
export declare function iconSources(name: PaymentIconName | (string & {}), options?: UrlOptions): { src: string; srcset: string };
export declare function iconLabel(name: PaymentIconName | PaymentIcon | (string & {}), locale?: string): string;
export declare function searchIcons(
  query?: string,
  filters?: { region?: string; category?: string; includeLegacy?: boolean },
): PaymentIcon[];
