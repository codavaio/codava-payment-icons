import type { DefineComponent, InjectionKey, Plugin, Ref } from 'vue';
import type { PaymentIconName, PaymentIconFormat } from '@codavaio/codava-payment-icons';

type Reactiveish<T> = T | Ref<T> | (() => T);

export interface PaymentIconsOptions {
  baseUrl?: Reactiveish<string>;
  format?: Reactiveish<PaymentIconFormat>;
  locale?: Reactiveish<string>;
}

export interface PaymentIconProps {
  name: PaymentIconName | (string & {});
  size?: number | string;
  format?: PaymentIconFormat;
  locale?: string;
  alt?: string;
  baseUrl?: string;
}

export declare const PaymentIconsKey: InjectionKey<PaymentIconsOptions>;
export declare const PaymentIcon: DefineComponent<PaymentIconProps>;
export declare function createPaymentIcons(options?: PaymentIconsOptions): Plugin;
export default PaymentIcon;

declare module 'vue' {
  interface GlobalComponents {
    PaymentIcon: typeof PaymentIcon;
  }
}
