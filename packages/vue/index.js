import { defineComponent, h, inject, unref } from 'vue';
import { getIcon, iconSources, iconLabel, DEFAULT_BASE_URL } from '@codavaio/codava-payment-icons';

export const PaymentIconsKey = Symbol('payment-icons');

const resolve = (value) => (typeof value === 'function' ? value() : unref(value));

export const PaymentIcon = defineComponent({
  name: 'PaymentIcon',
  props: {
    name: { type: String, required: true },
    size: { type: [Number, String], default: 48 },
    format: { type: String, default: undefined },
    locale: { type: String, default: undefined },
    alt: { type: String, default: undefined },
    baseUrl: { type: String, default: undefined },
  },
  setup(props) {
    const config = inject(PaymentIconsKey, {});
    return () => {
      const icon = getIcon(props.name);
      if (!icon) {
        console.warn(`[payment-icons] Unknown icon "${props.name}"`);
        return null;
      }
      const size = Number(props.size);
      const { src, srcset } = iconSources(icon.slug, {
        size,
        format: props.format ?? resolve(config.format) ?? 'webp',
        baseUrl: props.baseUrl ?? resolve(config.baseUrl) ?? DEFAULT_BASE_URL,
      });
      return h('img', {
        src,
        srcset: srcset || undefined,
        alt: props.alt ?? iconLabel(icon, props.locale ?? resolve(config.locale) ?? 'en'),
        width: size,
        height: size,
        loading: 'lazy',
        decoding: 'async',
        style: { objectFit: 'contain' },
        'data-payment-icon': icon.slug,
      });
    };
  },
});

/**
 * Vue plugin. `locale` may be a string, a ref, or a getter so it can follow vue-i18n.
 */
export function createPaymentIcons(options = {}) {
  return {
    install(app) {
      app.provide(PaymentIconsKey, options);
      app.component('PaymentIcon', PaymentIcon);
    },
  };
}

export default PaymentIcon;
