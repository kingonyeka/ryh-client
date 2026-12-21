'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  CHECKOUT_CURRENCY,
  CONSULTATIONS_ONLY,
  ONLY_PARAM,
  OPTION_PARAM,
  useProducts,
} from '@/features/checkout';
import { useProgram } from '@/features/enrollment';
import { useAccount } from '@/hooks/useAccount';

import { useConsultationTypes } from '../hooks/useConsultationTypes';
import {
  buildOptions,
  continueHref,
  DEFAULT_OPTION,
  isOptionKey,
  type OptionGroup,
  type OptionView,
} from '../options';

import { ASSESSMENT_HREF, OptionsSkeleton } from './ChooseParts';
import { OptionCard } from './OptionCard';
import { SelectionSidebar } from './SelectionSidebar';

const GROUPS: { key: OptionGroup; title: string; note: (maxPeople?: number) => string }[] = [
  { key: 'consultations', title: '1-to-1 consultations', note: () => 'video call with Dr. Dieter' },
  {
    key: 'program',
    title: 'Live program',
    note: (maxPeople) => (maxPeople ? `${maxPeople} places per cohort` : 'small group'),
  },
  { key: 'courses', title: 'Courses', note: () => 'learn at your own pace' },
];

function NotSure() {
  return (
    <div className="px-5">
      <h2 className="text-body-compact font-bold text-heading">Not sure which to pick?</h2>
      <p className="mt-2 text-body-sm text-muted">
        Answer 6 quick questions and we&apos;ll recommend the best start for you. It takes under 2
        minutes.
      </p>
      <ButtonLink href={ASSESSMENT_HREF} variant="secondary" size="sm" className="mt-4">
        Take the free assessment
      </ButtonLink>
    </div>
  );
}

/** Phones only (not designed): the selection and Continue stay in reach on a long page. */
function MobileSelectionBar({ option, href }: { option: OptionView; href: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-4 border-t border-border bg-background px-6 py-3 shadow-raised lg:hidden">
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-compact font-bold text-heading">{option.title}</p>
        {option.price && (
          <p className="text-caption text-muted">
            {option.price.amount} · {option.price.note}
          </p>
        )}
      </div>
      <ButtonLink href={href} size="md">
        Continue
      </ButtonLink>
    </div>
  );
}

/**
 * S1–S1d: the options, under ChooseFrame's heading. The pick lives in `?option=`, so the stepper
 * follows it.
 */
export function ChooseScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const account = useAccount();
  const types = useConsultationTypes();
  const products = useProducts();
  const program = useProgram();
  const currency = CHECKOUT_CURRENCY;

  // "Book a consultation" shows the consultations alone (newest fixes).
  const isConsultationsOnly = searchParams.get(ONLY_PARAM) === CONSULTATIONS_ONLY;
  const groups = isConsultationsOnly ? GROUPS.filter(({ key }) => key === 'consultations') : GROUPS;
  const requested = searchParams.get(OPTION_PARAM);
  const selectedKey = isOptionKey(requested) ? requested : DEFAULT_OPTION;
  const options = buildOptions({
    types: types.data,
    products: products.data,
    program: program.data,
    currency,
  }).filter(({ group }) => groups.some(({ key }) => key === group));
  const selected = options.find((option) => option.key === selectedKey) ?? options[0];
  const href = selected ? continueHref(selected.key, Boolean(account.data)) : ASSESSMENT_HREF;

  function select(key: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set(OPTION_PARAM, key);
    router.replace(`?${params.toString()}`, { scroll: false });
  }

  const isLoading = types.isPending || products.isPending;
  const hasFailed = types.isLoadingError || products.isLoadingError;

  return (
    <>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,45rem)_minmax(0,23.5rem)] lg:gap-6">
        <div
          role="radiogroup"
          aria-label={
            isConsultationsOnly ? 'Choose your consultation' : 'How would you like to start?'
          }
          className="min-w-0"
        >
          {hasFailed ? (
            <Alert tone="error" title="We couldn't load the options">
              Please check your connection and try again.{' '}
              <Button
                variant="tertiary"
                size="sm"
                onClick={() => {
                  void types.refetch();
                  void products.refetch();
                }}
              >
                Try again
              </Button>
            </Alert>
          ) : isLoading ? (
            <OptionsSkeleton />
          ) : (
            <div className="flex flex-col gap-8">
              {groups.map((group) => {
                const inGroup = options.filter((option) => option.group === group.key);
                if (inGroup.length === 0) return null;
                return (
                  <section key={group.key} aria-label={group.title}>
                    <h2 className="text-overline text-muted uppercase">
                      {group.title}
                      <span className="text-caption font-normal tracking-normal text-muted normal-case">
                        {' '}
                        · {group.note(program.data?.maxPeople)}
                      </span>
                    </h2>
                    <div className="mt-3 flex flex-col gap-3">
                      {inGroup.map((option) => (
                        <OptionCard
                          key={option.key}
                          option={option}
                          isSelected={option.key === selected?.key}
                          onSelect={() => select(option.key)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-10 lg:sticky lg:top-24 lg:self-start">
          {selected && <SelectionSidebar option={selected} continueHref={href} />}
          <NotSure />
        </aside>
      </div>
      {selected && <MobileSelectionBar option={selected} href={href} />}
    </>
  );
}
