import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

type RetryAlertProps = { title: string; isRetrying?: boolean; onRetry: () => void };

export function RetryAlert({ title, isRetrying = false, onRetry }: RetryAlertProps) {
  return (
    <Alert tone="error" title={title} className="mt-6">
      Please check your connection and try again.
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
