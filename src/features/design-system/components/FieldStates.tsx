import { MailIcon } from '@/components/ui/icons';
import { PasswordField } from '@/components/ui/PasswordField';
import { TextField } from '@/components/ui/TextField';

import { OtpDemo } from './OtpDemo';
import { PreviewSection } from './PreviewSection';

const EMAIL = 'test@example.com';
const HINT = 'Use an email you can access.';

export function FieldStates() {
  return (
    <PreviewSection
      id="forms"
      title="Forms"
      description="Persistent labels; hints and errors survive every state. Validate after blur or submit, explain the problem next to the field and keep what was entered."
    >
      <div>
        <h3 className="text-title text-heading">Text inputs</h3>
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <TextField label="Email address" placeholder="name@example.com" hint={HINT} />
          <TextField
            label="Email address"
            defaultValue={EMAIL}
            leadingIcon={<MailIcon />}
            hint={HINT}
          />
          <TextField
            label="Email address"
            defaultValue="test@example"
            hint={HINT}
            error="Enter a valid email address, like name@example.com."
          />
          <TextField
            label="Email address"
            defaultValue={EMAIL}
            hint="Checking your email address…"
          />
          <TextField label="Email address" defaultValue={EMAIL} hint={HINT} disabled />
          <PasswordField label="Password" defaultValue="Password12" />
        </div>
      </div>
      <div>
        <h3 className="text-title text-heading">Verification code</h3>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <OtpDemo id="code-empty" label="Verification code" />
          <OtpDemo id="code-filled" label="Verification code" initialCode="274136" />
          <OtpDemo id="code-error" label="Code not recognised" initialCode="274136" hasError />
          <OtpDemo id="code-disabled" label="Verification code" initialCode="274136" isDisabled />
        </div>
      </div>
    </PreviewSection>
  );
}
