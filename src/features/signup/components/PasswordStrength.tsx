import { Fragment } from 'react';

import { cn } from '@/lib/utils';

import { getPasswordStrength, STRENGTH_SEGMENTS } from '../password-strength';

type PasswordStrengthProps = {
  password: string;
  /** id for the rules line, so the password field can reference it with aria-describedby. */
  id: string;
};

function Separator() {
  return (
    <span aria-hidden="true" className="mx-1">
      {' · '}
    </span>
  );
}

/** Meter + "Strong password · ✓ 8+ characters · …". Green only once every rule is met. */
export function PasswordStrength({ password, id }: PasswordStrengthProps) {
  const { rules, score, label, isStrong } = getPasswordStrength(password);

  return (
    <div className="mt-5">
      <div aria-hidden="true" className="flex gap-1">
        {Array.from({ length: STRENGTH_SEGMENTS }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-1.5 flex-1 rounded-full',
              index < score ? (isStrong ? 'bg-success-800' : 'bg-slate-600') : 'bg-slate-200',
            )}
          />
        ))}
      </div>
      <p
        id={id}
        className={cn(
          'mt-2 text-caption leading-4 font-semibold',
          isStrong ? 'text-success-800' : 'text-slate-600',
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
              className={cn(
                'whitespace-nowrap',
                rule.isMet ? 'text-success-800' : 'text-slate-600',
              )}
            >
              {rule.isMet && <span aria-hidden="true">✓ </span>}
              {rule.label}
              <span className="sr-only">{rule.isMet ? ' (met)' : ' (not met)'}</span>
            </span>
          </Fragment>
        ))}
      </p>
    </div>
  );
}
