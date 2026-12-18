import Image from 'next/image';

import replayPhoto from '@/assets/portal/metabolic-reset.jpg';
import { ContentImage } from '@/components/ui/ContentImage';
import { allowedImageUrl } from '@/features/learning';

/** A replay's thumbnail from Vimeo, or our photo; fills its positioned parent (decorative). */
export function ReplayImage({ url, sizes }: { url: string | null; sizes: string }) {
  const remote = allowedImageUrl(url);
  if (remote) return <Image src={remote} alt="" fill sizes={sizes} className="object-cover" />;
  return <ContentImage src={replayPhoto} alt="" fill sizes={sizes} className="object-cover" />;
}
