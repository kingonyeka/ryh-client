import { Fragment } from 'react';

import { cn } from '@/lib/utils';

import { getPasswordStrength, STRENGTH_SEGMENTS } from '@/lib/password-strength';

type PasswordStrengthProps = {
  password: string;
  /** id for the rules line, so the password field can reference it with aria-describedby. */
  id: string;
  /**
   * `inline`: "Strong password · ✓ 8+ characters · …" (sign-up, reset).
   * `checklist`: the label on its own line, then each rule with a check circle (PF·02).
   */
  variant?: 'inline' | 'checklist';
  /** Adds the "Not your email" rule. */
  email?: string;
  className?: string;
};

type Strength = ReturnType<typeof getPasswordStrength>;

function Separator() {
  return (
    <span aria-hidden="true" className="mx-1">
      {' · '}
    </span>
  );
}

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Meter({ score, isStrong, gapClassName }: Strength & { gapClassName: string }) {
  return (
    <div aria-hidden="true" className={cn('flex', gapClassName)}>
      {Array.from({ length: STRENGTH_SEGMENTS }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-1.5 flex-1 rounded-full',
            index < score ? (isStrong ? 'bg-success-strong' : 'bg-muted') : 'bg-border',
          )}
        />
      ))}
    </div>
  );
}

function InlineRules({ id, rules, label, isStrong }: Strength & { id: string }) {
  return (
    <p
      id={id}
      className={cn(
        'mt-2 text-caption leading-4 font-semibold',
        isStrong ? 'text-success-strong' : 'text-muted',
      )}
    >
      {label && (
        <>
          <span className="whitespace-nowrap">{label}</span>
          <Separator />
        </>
      )}
      {rules.map((rule, index) => (
        <Fragment key={rule.id}>
          {index > 0 && <Separator />}
          <span
            className={cn('whitespace-nowrap', rule.isMet ? 'text-success-strong' : 'text-muted')}
          >
            {rule.isMet && <span aria-hidden="true">✓ </span>}
            {rule.label}
            <span className="sr-only">{rule.isMet ? ' (met)' : ' (not met)'}</span>
          </span>
        </Fragment>
      ))}
    </p>
  );
}

function ChecklistRules({ id, rules, label, isStrong }: Strength & { id: string }) {
  return (
    <div id={id}>
      {label && (
        <p
          className={cn(
            'mt-3 text-caption font-semibold',
            isStrong ? 'text-success-strong' : 'text-muted',
          )}
        >
          {label}
        </p>
      )}
      <ul className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 md:flex md:flex-wrap">
        {rules.map((rule) => (
          <li key={rule.id} className="flex items-center gap-2 text-caption text-foreground">
            <span
              aria-hidden="true"
              className={cn(
                'flex size-4.5 shrink-0 items-center justify-center rounded-full text-caption font-bold',
                rule.isMet ? 'bg-success-subtle text-success-strong' : 'border border-border',
              )}
            >
              {rule.isMet && '✓'}
            </span>
            {capitalise(rule.label)}
            <span className="sr-only">{rule.isMet ? ' (met)' : ' (not met)'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Meter + rules, each ticked as it's met. Green only once every rule is met. */
export function PasswordStrength({
  password,
  id,
  variant = 'inline',
  email,
  className,
}: PasswordStrengthProps) {
  const strength = getPasswordStrength(password, { email });
  const isChecklist = variant === 'checklist';

  return (
    <div className={cn(!isChecklist && 'mt-5', className)}>
      {/* PF·02's segments sit 6px apart; rounded up to 8px for the 4px grid. */}
      <Meter {...strength} gapClassName={isChecklist ? 'gap-2' : 'gap-1'} />
      {isChecklist ? (
        <ChecklistRules id={id} {...strength} />
      ) : (
        <InlineRules id={id} {...strength} />
      )}
    </div>
  );
}
