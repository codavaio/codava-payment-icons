import { createContext, createElement, useContext } from 'react';
import { getIcon, iconSources, iconLabel, DEFAULT_BASE_URL } from '@codavaio/codava-payment-icons';

export const PaymentIconsContext = createContext({});

export function PaymentIconsProvider({ children, ...options }) {
  return createElement(PaymentIconsContext.Provider, { value: options }, children);
}

export function PaymentIcon({ name, size = 48, format, locale, alt, baseUrl, style, ...rest }) {
  const config = useContext(PaymentIconsContext);
  const icon = getIcon(name);
  if (!icon) {
    console.warn(`[payment-icons] Unknown icon "${name}"`);
    return null;
  }
  const px = Number(size);
  const { src, srcset } = iconSources(icon.slug, {
    size: px,
    format: format ?? config.format ?? 'webp',
    baseUrl: baseUrl ?? config.baseUrl ?? DEFAULT_BASE_URL,
  });
  return createElement('img', {
    src,
    srcSet: srcset || undefined,
    alt: alt ?? iconLabel(icon, locale ?? config.locale ?? 'en'),
    width: px,
    height: px,
    loading: 'lazy',
    decoding: 'async',
    style: { objectFit: 'contain', ...style },
    'data-payment-icon': icon.slug,
    ...rest,
  });
}

export default PaymentIcon;
