'use client';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { DeletionBanner } from '@/features/account-deletion';
import { UnfinishedPaymentBanner } from '@/features/booking';
import { useAutoStartTour } from '@/features/tour';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { cn } from '@/lib/utils';

import { PORTAL_ACTIONS } from '../constants';
import { homeSubtitle, homeTitle } from '../home-copy';
import { pickHomeView, type HomeView } from '../home-state';
import { useHome } from '../hooks/useHome';
import { useToday } from '../hooks/useToday';
import { HomeBody } from './home/HomeBody';
import { SummaryRows } from './home/SummaryRows';
import { PortalHomeSkeleton } from './PortalHomeSkeleton';

/** "My calendar" and "Book a consultation", beside the greeting (D·01–D·04). */
function HeaderActions() {
  return (
    <div className="flex flex-col gap-2 md:flex-row">
      <ButtonLink href={PORTAL_ACTIONS.calendar} variant="secondary" size="md" className="md:w-46">
        My calendar
      </ButtonLink>
      <ButtonLink href={PORTAL_ACTIONS.book} variant="secondary" size="md" className="md:w-46">
        Book a consultation
      </ButtonLink>
    </div>
  );
}

/** Without the facts, "nothing booked" could be wrong: those two versions aren't shown. */
function isGuess(view: HomeView) {
  return view.kind === 'new' || view.kind === 'returning';
}

/** The portal's home: what's next for this member (D·01–D·04), or where to start (D·00). */
export function PortalHome() {
  const account = useRequireAccount();
  const home = useHome(Boolean(account.data));
  const today = useToday();
  const now = useNow();

  const member = account.data;
  const isReady = member && now && !home.isLoading;
  const view = isReady ? pickHomeView(home.data, now) : undefined;
  const isUnknown = view !== undefined && home.hasFailed && isGuess(view);
  const isNew = view?.kind === 'new' && !isUnknown;
  // The tour never covers "Join": it waits for a visit without a call or class about to start.
  const isUrgent = view?.kind === 'visit-soon' || view?.kind === 'live-class';
  useAutoStartTour(view !== undefined && !isUnknown && !isUrgent);

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        {member && <DeletionBanner account={member} className="mb-6" />}
        {member && <UnfinishedPaymentBanner className="mb-6" />}
        {member && today && <p className="text-body-sm text-muted">{today}</p>}
        {isReady && view ? (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div>
              <h1
                className={cn(
                  'mt-2 text-h1-mobile text-heading md:text-h1',
                  !isNew && 'md:text-tagline',
                )}
              >
                {isUnknown
                  ? `Welcome, ${member.firstName}`
                  : homeTitle(view, member.firstName, now)}
              </h1>
              {!isUnknown && (
                <p className="mt-2 text-body-lg text-muted">{homeSubtitle(view, home.data, now)}</p>
              )}
            </div>
            {!isNew && <HeaderActions />}
          </div>
        ) : (
          <h1 className="sr-only">Home</h1>
        )}

        {(account.isPending || (member && !isReady)) && <PortalHomeSkeleton />}

        {account.isLoadingError && (
          <Alert tone="error" title="We couldn't load your account" className="mt-5 max-w-140">
            Please check your connection and try again.
            <Button
              variant="secondary"
              size="md"
              onClick={() => account.refetch()}
              className="mt-3 flex"
            >
              Try again
            </Button>
          </Alert>
        )}

        {isReady && home.hasFailed && (
          <Alert tone="error" title="Some of your home page didn't load" className="mt-6">
            Your bookings and courses are safe. Please check your connection and try again.
            <Button
              variant="secondary"
              size="md"
              isLoading={home.isRetrying}
              loadingLabel="Loading again…"
              onClick={home.retry}
              className="mt-3 flex"
            >
              Try again
            </Button>
          </Alert>
        )}

        {isReady &&
          view &&
          (isUnknown ? <SummaryRows /> : <HomeBody view={view} data={home.data} now={now} />)}
      </div>
    </main>
  );
}
