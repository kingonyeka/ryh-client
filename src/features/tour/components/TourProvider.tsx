'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useMemo, useState, type ReactNode } from 'react';

import { useToast } from '@/components/ui/ToastProvider';
import { useAccount } from '@/hooks/useAccount';
import { useMediaQuery } from '@/hooks/useMediaQuery';

import { replayHint, tourSteps } from '../content';
import { useCompleteTour } from '../hooks/useCompleteTour';
import { TourContext } from '../tour-context';
import { AllSetDialog, SkipTourDialog, WelcomeDialog } from './TourDialogs';
import { TourStep } from './TourStep';

/** Where the tour happens: its steps light up parts of Home. */
const HOME = '/home';
/** The header shows the name, and the tabs, from this width (the `lg` breakpoint). */
const WIDE = '(min-width: 75rem)';

type Screen =
  | { kind: 'welcome' }
  | { kind: 'step'; index: number }
  /** Asking, part-way through. */
  | { kind: 'skip'; index: number }
  | { kind: 'done' };

type TourProviderProps = {
  /** The Learn tab has a page: the courses steps then say what's in it. */
  isLearnLive: boolean;
  children: ReactNode;
};

/** TR·00 to TR·07: the product tour, over Home. Opened by Home itself or from the user menu. */
export function TourProvider({ isLearnLive, children }: TourProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { show, dismiss } = useToast();
  const account = useAccount();
  const isWide = useMediaQuery(WIDE);
  const { mutate: save } = useCompleteTour();
  const [screen, setScreen] = useState<Screen>();
  const [isReplay, setIsReplay] = useState(false);

  const start = useCallback(
    (options: { isReplay: boolean }) => {
      if (pathname !== HOME) router.push(HOME);
      // "Welcome back" would show through the part that's lit up.
      dismiss();
      setIsReplay(options.isReplay);
      setScreen({ kind: 'welcome' });
    },
    [dismiss, pathname, router],
  );
  const context = useMemo(() => ({ start }), [start]);
  const steps = useMemo(() => tourSteps({ isLearnLive, isWide }), [isLearnLive, isWide]);

  function complete() {
    if (!isReplay) save();
  }

  function leave() {
    complete();
    setScreen(undefined);
  }

  function skipFromWelcome() {
    leave();
    show({ title: 'Tour skipped', description: replayHint(isWide) });
  }

  function goTo(index: number) {
    if (index < steps.length) {
      setScreen({ kind: 'step', index });
      return;
    }
    complete();
    setScreen({ kind: 'done' });
  }

  function renderScreen() {
    if (!screen || !account.data) return null;
    switch (screen.kind) {
      case 'welcome':
        return (
          <WelcomeDialog
            firstName={account.data.firstName}
            steps={steps}
            onStart={() => goTo(0)}
            onSkip={skipFromWelcome}
          />
        );
      case 'step': {
        const { index } = screen;
        const step = steps[index];
        return (
          step && (
            <TourStep
              step={step}
              index={index}
              count={steps.length}
              onNext={() => goTo(index + 1)}
              onBack={index > 0 ? () => goTo(index - 1) : undefined}
              onSkip={() => setScreen({ kind: 'skip', index })}
            />
          )
        );
      }
      case 'skip':
        return (
          <SkipTourDialog
            hint={replayHint(isWide)}
            onContinue={() => goTo(screen.index)}
            onSkip={leave}
          />
        );
      case 'done':
        return (
          <AllSetDialog
            hint={replayHint(isWide)}
            areas={steps.map(({ chip }) => chip)}
            onClose={() => setScreen(undefined)}
          />
        );
    }
  }

  return (
    <TourContext value={context}>
      {children}
      {renderScreen()}
    </TourContext>
  );
}
