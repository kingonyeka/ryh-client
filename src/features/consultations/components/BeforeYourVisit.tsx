'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  getDocument,
  LogReadingDrawer,
  UploadResultsDrawer,
  type HealthDocument,
  type ReadingKind,
} from '@/features/health';
import { LogWeightDrawer } from '@/features/progress';
import { formatDay } from '@/lib/dates';

import { useIntake } from '../hooks/useIntake';
import { prepQueryKey, usePrep, useTickPrepTask } from '../hooks/usePrep';
import { doneLabel, intakeTask, taskAction, taskDetail } from '../prep-tasks';
import type { MemberBooking, PrepTask } from '../schemas';
import { IntakeDrawer } from './IntakeDrawer';
import { PrepRow } from './PrepRow';
import { WhatWeCover } from './WhatWeCover';

const CARD_CLASSES = 'rounded-lg border border-border bg-background p-5 md:p-6';

type Open =
  | { kind: 'reading'; task: PrepTask; healthKind: ReadingKind }
  | { kind: 'upload'; task: PrepTask }
  | { kind: 'weigh-in' }
  | { kind: 'intake' };

function PrepSkeleton() {
  return (
    <SkeletonGroup label="Loading what to do before your visit" className={CARD_CLASSES}>
      <Skeleton className="h-6 w-40" />
      <Skeleton className="mt-3 h-4 w-72 max-w-full rounded-sm" />
      {[0, 1, 2].map((row) => (
        <Skeleton key={row} className="mt-6 h-12" />
      ))}
    </SkeletonGroup>
  );
}

type BeforeYourVisitProps = { booking: MemberBooking; now: Date };

/**
 * C·A4 / C·A5: what Dr. Dieter asked for before the call (prep tasks, and his questions as one
 * more task), and what the call will cover. Left out when there's neither.
 */
export function BeforeYourVisit({ booking, now }: BeforeYourVisitProps) {
  const prep = usePrep(booking.id);
  const intake = useIntake(booking.id);
  const tick = useTickPrepTask(booking.id);
  const toast = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<Open | null>(null);
  const clinician = booking.clinician.name;

  if (prep.isPending || intake.isPending) return <PrepSkeleton />;
  const failed = [prep, intake].filter((query) => query.isLoadingError);
  if (failed.length > 0) {
    return (
      <Alert tone="error" title="We couldn't load what to do before your visit">
        Please check your connection and try again.
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 flex"
          onClick={() => failed.forEach((query) => void query.refetch())}
        >
          Try again
        </Button>
      </Alert>
    );
  }

  const tasks = prep.data?.prep?.tasks ?? [];
  const questions = intake.data?.questions ?? [];
  const checkIn = intake.data && questions.length > 0 ? intakeTask(intake.data) : undefined;
  const agenda = prep.data?.prep?.agenda ?? [];
  if (tasks.length === 0 && !checkIn && agenda.length === 0) return null;

  const total = tasks.length + (checkIn ? 1 : 0);
  const done = tasks.filter((task) => task.done).length + (checkIn?.done ? 1 : 0);
  const refresh = () => queryClient.invalidateQueries({ queryKey: prepQueryKey(booking.id) });
  const close = () => setOpen(null);

  async function handleUploaded(document: HealthDocument) {
    close();
    void refresh();
    // Fetched now, so "View" can open it straight from the click.
    const link = await getDocument(document.id).then(
      (found) => found.link,
      () => undefined,
    );
    toast.show({
      title: `${document.title} uploaded`,
      description: `${clinician} will review it before ${formatDay(booking.startsAt)}.`,
      ...(link && {
        action: { label: 'View', onClick: () => window.open(link, '_blank', 'noopener') },
      }),
    });
  }

  function actionFor(task: PrepTask) {
    const action = taskAction(task, booking.startsAt, now);
    const button = (label: string, next: Open) => (
      <Button variant="secondary" size="sm" onClick={() => setOpen(next)}>
        {label}
        <span className="sr-only"> ({task.label})</span>
      </Button>
    );
    if (action.kind === 'reading') {
      return button('Log a reading', { kind: 'reading', task, healthKind: action.healthKind });
    }
    if (action.kind === 'upload') return button('Upload results', { kind: 'upload', task });
    if (action.kind === 'weigh-in') return button('Log weight', { kind: 'weigh-in' });
    return undefined;
  }

  return (
    <div className="flex flex-col gap-6">
      {total > 0 && (
        <section aria-labelledby="before-visit-title" className={CARD_CLASSES}>
          <div className="flex items-start justify-between gap-4 pb-4">
            <div>
              <h2 id="before-visit-title" className="text-subheading font-semibold text-heading">
                Before your visit
              </h2>
              <p className="mt-1 text-caption text-muted">
                {clinician} asked for these so the call can focus on you.
              </p>
            </div>
            <Badge tone={done === total ? 'success' : 'warning'} className="shrink-0 py-1.5">
              {done} of {total} done
            </Badge>
          </div>
          <ul>
            {tasks.map((task) => (
              <PrepRow
                key={task.id}
                title={task.label}
                detail={taskDetail(task, booking.startsAt)}
                isDone={task.done}
                doneLabel={doneLabel(task)}
                onTick={
                  taskAction(task, booking.startsAt, now).kind === 'tick'
                    ? (isDone) => tick.mutate({ taskId: task.id, done: isDone })
                    : undefined
                }
                action={actionFor(task)}
              />
            ))}
            {checkIn && intake.data && (
              <PrepRow
                title={checkIn.label}
                detail={checkIn.detail}
                isDone={checkIn.done}
                action={
                  <Button
                    variant={checkIn.done ? 'tertiary' : 'secondary'}
                    size="sm"
                    onClick={() => setOpen({ kind: 'intake' })}
                  >
                    {checkIn.done ? (intake.data.editable ? 'Change' : 'See answers') : 'Answer'}
                    <span className="sr-only"> ({checkIn.label})</span>
                  </Button>
                }
              />
            )}
          </ul>
          {tick.isError && (
            <p role="alert" className="mt-2 text-body-sm text-error-700">
              That tick didn&apos;t save. Please try again.
            </p>
          )}
        </section>
      )}
      {agenda.length > 0 && <WhatWeCover agenda={agenda} note={prep.data?.prep?.note ?? null} />}

      <LogReadingDrawer
        isOpen={open?.kind === 'reading'}
        onClose={close}
        kind={open?.kind === 'reading' ? open.healthKind : 'blood_pressure'}
        task={open?.kind === 'reading' ? open.task.label : undefined}
        onSaved={() => {
          close();
          void refresh();
          toast.show({
            title: 'Reading saved',
            description: `${clinician} will see it before your visit.`,
          });
        }}
      />
      <UploadResultsDrawer
        isOpen={open?.kind === 'upload'}
        onClose={close}
        task={open?.kind === 'upload' ? open.task.label : undefined}
        onUploaded={(document) => void handleUploaded(document)}
      />
      <LogWeightDrawer
        isOpen={open?.kind === 'weigh-in'}
        onClose={close}
        latest={undefined}
        onLogged={() => {
          void refresh();
          toast.show({ title: 'Weight logged', description: 'Your weigh-in is ticked off.' });
        }}
      />
      {intake.data && checkIn && (
        <IntakeDrawer
          isOpen={open?.kind === 'intake'}
          onClose={close}
          bookingId={booking.id}
          intake={intake.data}
          title={checkIn.label}
          clinician={clinician}
        />
      )}
    </div>
  );
}
