import { Button } from '@/components/ui/Button';
import { GearIcon } from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';
import { formatDay, formatTime } from '@/lib/dates';

const DEFAULT_MESSAGE = "We're making some improvements. Please check back soon.";

type MaintenanceScreenProps = {
  /** The admin app's message, if it wrote one. */
  message?: string | null;
  /** When it should be back, if known. */
  endsAt?: string | null;
  onRetry: () => void;
  isRetrying: boolean;
};

/** Not designed: "We'll be right back" while the admin app has maintenance mode on. */
export function MaintenanceScreen({
  message,
  endsAt,
  onRetry,
  isRetrying,
}: MaintenanceScreenProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 py-16 text-center">
      <Logo variant="dark" className="h-10" />
      <span className="mt-12 flex size-14 items-center justify-center rounded-full bg-accent-subtle text-accent">
        <GearIcon className="size-7" />
      </span>
      <h1 className="mt-6 text-h1-mobile text-heading md:text-h1">We&apos;ll be right back</h1>
      <p className="mt-4 max-w-120 text-body-md text-muted">{message || DEFAULT_MESSAGE}</p>
      {endsAt && (
        <p className="mt-3 text-body-sm font-semibold text-heading">
          Expected back {formatDay(endsAt)} · {formatTime(endsAt)}
        </p>
      )}
      <Button
        variant="secondary"
        size="md"
        className="mt-8"
        isLoading={isRetrying}
        loadingLabel="Checking…"
        onClick={onRetry}
      >
        Try again
      </Button>
    </main>
  );
}
