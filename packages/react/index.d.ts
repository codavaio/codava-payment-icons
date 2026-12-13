import type { ImgHTMLAttributes, ReactElement, ReactNode, Context } from 'react';
import type { PaymentIconName, PaymentIconFormat } from '@codavaio/codava-payment-icons';

export interface PaymentIconsOptions {
  baseUrl?: string;
  format?: PaymentIconFormat;
  locale?: string;
}

export interface PaymentIconProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> {
  name: PaymentIconName | (string & {});
  size?: number | string;
  format?: PaymentIconFormat;
  locale?: string;
  baseUrl?: string;
}

export declare const PaymentIconsContext: Context<PaymentIconsOptions>;
export declare function PaymentIconsProvider(props: PaymentIconsOptions & { children?: ReactNode }): ReactElement;
export declare function PaymentIcon(props: PaymentIconProps): ReactElement | null;
export default PaymentIcon;
