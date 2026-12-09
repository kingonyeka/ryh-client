import type { Profile } from '../schemas';

/** P2·10B: notes the API adds, e.g. "Keep taking your medication as prescribed". */
export function ProfileBanners({ banners }: Pick<Profile, 'banners'>) {
  if (banners.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      {banners.map((banner) => (
        <section key={banner.key} className="rounded-lg bg-warning-50 p-6 text-warning-800">
          <h2 className="text-body-compact font-bold">{banner.title}</h2>
          <p className="mt-1 text-body-sm">{banner.text}</p>
        </section>
      ))}
    </div>
  );
}
