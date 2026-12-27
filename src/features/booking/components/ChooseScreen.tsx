'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { InfoIcon } from '@/components/ui/icons';
import { useRecommendation } from '@/features/assessment';
import { CHECKOUT_CURRENCY, OPTION_PARAM, useProducts } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import { useBookingsOpen, useConsultationTypes } from '../hooks/useConsultationTypes';
import {
  buildOptions,
  continueHref,
  DEFAULT_OPTION,
  isOptionKey,
  type OptionView,
} from '../options';
import { CHOOSE_AREAS, OptionsSkeleton, SelectionSkeleton } from './ChooseParts';
import { OptionCard } from './OptionCard';
import { SelectionSidebar } from './SelectionSidebar';
import { WaitlistCard } from './WaitlistCard';

/** Phones only (not designed): the selection and Continue stay in reach on a long page. */
function MobileSelectionBar({ option, href }: { option: OptionView; href: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-4 border-t border-border bg-background px-6 py-3 shadow-raised lg:hidden">
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-compact font-bold text-heading">{option.title}</p>
        {option.price && (
          <p className="text-caption text-muted">
            {option.price.amount} · {option.price.currency} one-time
          </p>
        )}
      </div>
      <ButtonLink href={href} size="md">
        Continue
      </ButtonLink>
    </div>
  );
}

/** BK·03: Dr. Dieter's calendar is closed for now. */
function PausedBanner() {
  return (
    <div role="status" className="flex gap-4 rounded-md bg-warning-50 p-5">
      <InfoIcon aria-hidden="true" className="mt-1 size-5 shrink-0 text-warning-800" />
      <div>
        <p className="text-body-md font-bold text-heading">
          Dr. Dieter isn&apos;t taking new bookings right now
        </p>
        <p className="mt-1 text-body text-foreground">
          His calendar is full for now. Join the waitlist and we&apos;ll email you the moment a time
          opens.
        </p>
      </div>
    </div>
  );
}

/**
 * BK·01–03: Fit and Strategy, under ChooseFrame's heading. The pick lives in `?option=`, so a
 * link can preselect one. Paused bookings grey the cards out and offer the waitlist.
 */
export function ChooseScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const account = useAccount();
  const types = useConsultationTypes();
  const isOpen = useBookingsOpen();
  const products = useProducts();
  const { recommended } = useRecommendation();

  const options = buildOptions({
    types: types.data,
    products: products.data,
    currency: CHECKOUT_CURRENCY,
    recommended,
  });
  const requested = searchParams.get(OPTION_PARAM);
  // Their assessment's pick comes first, unless a link asked for one.
  const fallbackKey = options.find((option) => option.isRecommended)?.key ?? DEFAULT_OPTION;
  const selectedKey = isOptionKey(requested) ? requested : fallbackKey;
  const selected = options.find((option) => option.key === selectedKey) ?? options[0];
  const isPaused = isOpen.data === false;

  function select(key: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set(OPTION_PARAM, key);
    router.replace(`?${params.toString()}`, { scroll: false });
  }

  const isLoading = types.isPending || products.isPending;
  const hasFailed = types.isLoadingError || products.isLoadingError;

  return (
    <>
      <div className={CHOOSE_AREAS.options}>
        {hasFailed ? (
          <Alert tone="error" title="We couldn't load the consultations">
            Please check your connection and try again.
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 flex"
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
          <div className="flex flex-col gap-5">
            {isPaused && <PausedBanner />}
            <div
              role="radiogroup"
              aria-label="Choose your consultation"
              aria-disabled={isPaused || undefined}
              className="flex flex-col gap-5"
            >
              {options.map((option) => (
                <OptionCard
                  key={option.key}
                  option={option}
                  isSelected={option.key === selected?.key}
                  isDisabled={isPaused}
                  onSelect={() => select(option.key)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <aside className={CHOOSE_AREAS.aside}>
        {isLoading && !hasFailed ? (
          <SelectionSkeleton />
        ) : isPaused ? (
          <WaitlistCard
            key={account.data?.email ?? 'guest'}
            options={options}
            email={account.data?.email}
            fullName={account.data?.fullName}
          />
        ) : (
          selected && (
            <SelectionSidebar option={selected} continueHref={continueHref(selected.key)} />
          )
        )}
      </aside>
      {selected && !isPaused && !isLoading && (
        <MobileSelectionBar option={selected} href={continueHref(selected.key)} />
      )}
    </>
  );
}
