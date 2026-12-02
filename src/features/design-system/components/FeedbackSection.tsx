import { Alert } from '@/components/ui/Alert';
import { Toast } from '@/components/ui/Toast';

import { PreviewSection } from './PreviewSection';

export function FeedbackSection() {
  return (
    <PreviewSection
      id="feedback"
      title="Feedback"
      description="Keep critical guidance inline. Toasts confirm actions; they never carry the only copy of something important."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Alert tone="info" title="Check your inbox">
          A secure code is on its way to your email.
        </Alert>
        <Alert tone="success" title="Email verified">
          You&apos;re ready to make yourself at home.
        </Alert>
        <Alert tone="warning" title="Your code expires soon">
          Request a new code if you need more time.
        </Alert>
        <Alert tone="error" title="That code didn't work">
          Check all six digits or request a new code.
        </Alert>
      </div>
      <Toast
        title="Welcome to Reclaim, Jane"
        description="Your account is ready. Start with the free assessment."
        className="max-w-96"
      />
    </PreviewSection>
  );
}
