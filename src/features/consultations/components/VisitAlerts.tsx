import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

export const BOOKING_NOT_FOUND = 'booking_not_found';

export function NotFoundAlert() {
  return (
    <Alert tone="warning" title="We couldn't find this consultation">
      It may belong to another account. Yours are all under Consultations.
    </Alert>
  );
}

type RetryAlertProps = { title: string; isRetrying: boolean; onRetry: () => void };

export function RetryAlert({ title, isRetrying, onRetry }: RetryAlertProps) {
  return (
    <Alert tone="error" title={title}>
      Your booking is safe. Please check your connection and try again.
      <Button
        variant="secondary"
        size="sm"
        className="mt-3 flex"
        isLoading={isRetrying}
        loadingLabel="Loading again…"
        onClick={onRetry}
      >
        Try again
      </Button>
    </Alert>
  );
}
