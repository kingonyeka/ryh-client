import { IconBase, type IconProps } from './IconBase';

/** A certificate: a ticket-shaped card with a star in the middle ("Your certificates"). */
export function CertificateIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 5h14a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5V7a2 2 0 0 1 2-2Z" />
      <path d="m12 9 .9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3L12 9Z" />
    </IconBase>
  );
}
