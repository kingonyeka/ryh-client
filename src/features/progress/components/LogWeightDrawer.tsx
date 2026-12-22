'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ArrowRightIcon, ChevronDownIcon, ClockIcon } from '@/components/ui/icons';
import { ApiError, getErrorCode } from '@/lib/api-client';
import { cn } from '@/lib/utils';

import { emptyForm, entryBody, validateEntry, weightKgOf, type EntryErrors } from '../entry-form';
import { useLogWeight } from '../hooks/useWeight';
import { useWeightUnit } from '../hooks/useWeightUnit';
import { liveHint } from '../journey';
import { loggedHref } from '../links';
import { weightCheckSchema, type SavedEntry, type WeightCheck, type WeightEntry } from '../schemas';
import { EntryFields } from './EntryFields';
import { QuickCheck } from './QuickCheck';

const WEIGHT_CHECK = 'weight_check';

function readCheck(error: unknown): WeightCheck | undefined {
  if (getErrorCode(error) !== WEIGHT_CHECK || !(error instanceof ApiError)) return undefined;
  return weightCheckSchema.safeParse(error.problem).data;
}

type LogWeightDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Their last entry, for the line under the weight ("0.7 kg less than Mon 4 Jan"). */
  latest: WeightEntry | null | undefined;
  /** After saving; by default it opens "Logged" (WJ·04). */
  onLogged?: (saved: SavedEntry) => void;
};

/** One opening of the drawer: its own form, time and Idempotency-Key. */
function LogWeightPanel({ isOpen, onClose, latest, onLogged }: LogWeightDrawerProps) {
  const router = useRouter();
  const formId = useId();
  const weightRef = useRef<HTMLInputElement>(null);
  const [now] = useState(() => new Date());
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [form, setForm] = useState(() => emptyForm(now));
  const [errors, setErrors] = useState<EntryErrors>({});
  const [check, setCheck] = useState<WeightCheck>();
  const [unit, setUnit] = useWeightUnit();
  const log = useLogWeight();

  const kg = weightKgOf(form, unit);
  const hint = kg !== undefined && latest && !check ? liveHint(kg, latest, unit) : undefined;

  function save(confirmed = false) {
    const found = validateEntry(form, unit);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    log.mutate(
      { body: entryBody(form, unit), confirmed, idempotencyKey },
      {
        onSuccess: (saved) => {
          if (onLogged) onLogged(saved);
          else router.push(loggedHref(saved.entry.id));
          onClose();
        },
        onError: (error) => setCheck(readCheck(error)),
      },
    );
  }

  function fix() {
    setCheck(undefined);
    weightRef.current?.focus();
    weightRef.current?.select();
  }

  // A quick check is a question, not a failure.
  const failed = log.isError && !readCheck(log.error);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      eyebrow="New entry"
      title="Log your weight"
      footer={
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            variant={check ? 'secondary' : 'primary'}
            disabled={Boolean(check)}
            isLoading={log.isPending && !check}
            loadingLabel="Saving…"
          >
            Save entry
            <ArrowRightIcon className="size-5" />
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="flex flex-col gap-5"
      >
        <EntryFields
          form={form}
          onChange={(patch) => {
            if (patch.weight !== undefined) setCheck(undefined);
            setForm((current) => ({ ...current, ...patch }));
          }}
          errors={errors}
          unit={unit}
          onUnitChange={setUnit}
          now={now}
          weightRef={weightRef}
          isWeightFlagged={Boolean(check)}
          weightHint={
            hint && (
              <p
                className={cn(
                  'flex items-center gap-2 text-body-sm font-semibold',
                  hint.isDown ? 'text-success-strong' : 'text-muted',
                )}
              >
                {hint.isDown && <ChevronDownIcon className="size-4" />}
                {hint.text}
              </p>
            )
          }
          afterWeight={
            check && (
              <QuickCheck
                check={check}
                unit={unit}
                onFix={fix}
                onConfirm={() => save(true)}
                isConfirming={log.isPending}
              />
            )
          }
        />
        <p className="flex items-start gap-3 rounded-md bg-slate-100 p-4 text-body-sm text-foreground">
          <ClockIcon className="mt-0.5 size-5 shrink-0 text-heading" />
          <span>
            <strong className="font-bold">Tip:</strong> weigh at the same time each morning — after
            the bathroom, before breakfast.
          </span>
        </p>
        {failed && (
          <Alert tone="error" title="We couldn't save your entry">
            Check your connection and try again.
          </Alert>
        )}
      </form>
    </Drawer>
  );
}

/**
 * WJ·02 / WJ·03: log a weigh-in from the journey, Home's card or a visit's prep. Each opening
 * starts clean, with a new key, so retries of one save never make two entries.
 */
export function LogWeightDrawer(props: LogWeightDrawerProps) {
  const [opening, setOpening] = useState(props.isOpen ? 1 : 0);
  const [wasOpen, setWasOpen] = useState(props.isOpen);
  if (props.isOpen !== wasOpen) {
    setWasOpen(props.isOpen);
    if (props.isOpen) setOpening(opening + 1);
  }
  return <LogWeightPanel key={opening} {...props} />;
}
