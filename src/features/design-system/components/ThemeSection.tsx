import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

import { ALIASES } from '../constants';
import { OtpDemo } from './OtpDemo';
import { PreviewSection } from './PreviewSection';
import { SwatchList } from './SwatchList';

const THEMES = [
  { theme: 'light', title: 'Light' },
  { theme: 'dark', title: 'Dark' },
] as const;

/** The same aliases and sample card under each theme, side by side. */
export function ThemeSection() {
  return (
    <PreviewSection
      id="themes"
      title="Semantic aliases · light and dark"
      description='Bind colours by purpose. Both modes share the token names; dark applies inside data-theme="dark" (the app renders light until dark screens are designed).'
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {THEMES.map(({ theme, title }) => (
          <div
            key={theme}
            data-theme={theme}
            className="flex flex-col gap-8 rounded-2xl border border-border bg-surface p-6 text-foreground md:p-8"
          >
            <h3 className="text-title text-heading">{title}</h3>
            <SwatchList swatches={ALIASES} className="md:grid-cols-4" />
            <section
              aria-label={`${title} sample card`}
              className="flex flex-col gap-6 rounded-lg border border-border bg-background p-6"
            >
              <div>
                <p className="text-caption font-bold text-muted uppercase">
                  Step 2 of 3 <span aria-hidden="true">·</span> Verify it&apos;s you
                </p>
                <p className="mt-2 text-h1-mobile text-heading">Check your inbox</p>
                <p className="mt-2 text-body text-muted">
                  Enter the code sent to test@example.com.
                </p>
              </div>
              <OtpDemo id={`${theme}-code`} label="Verification code" initialCode="274136" />
              <Alert tone="info" title="Check your inbox">
                A secure code is on its way to your email.
              </Alert>
              <div className="flex flex-col gap-4">
                <Button isFullWidth>Verify email</Button>
                <Button variant="secondary" isFullWidth>
                  Resend code
                </Button>
                <Button variant="tertiary" size="sm">
                  Wrong address? Change email
                </Button>
              </div>
            </section>
          </div>
        ))}
      </div>
    </PreviewSection>
  );
}
