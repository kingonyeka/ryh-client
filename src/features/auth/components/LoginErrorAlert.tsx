import { Alert } from '@/components/ui/Alert';

import type { LoginErrorMessage } from '../login-errors';

type LoginErrorAlertProps = {
  message: LoginErrorMessage;
};

/** LI·02 / LI·03 error box above the social buttons (24px inset, as drawn). */
export function LoginErrorAlert({ message }: LoginErrorAlertProps) {
  return (
    <Alert tone="error" title={message.title} className="mt-5 p-6">
      {message.body}
    </Alert>
  );
}
