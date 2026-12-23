'use client';

import { useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { DialogHeading } from '@/components/ui/DialogHeading';
import { SelectField } from '@/components/ui/SelectField';
import { todayIn } from '@/features/booking';
import type { ReportPlanItem } from '@/features/reports';
import { getErrorCode } from '@/lib/api-client';

import { useAddPlanItem, useRemovePlanItem } from '../hooks/usePlan';
import {
  DAYS,
  DEFAULT_REMIND_AT,
  DEFAULT_SUGGESTED_WEEKS,
  FREQUENCIES,
  daysFor,
  frequencyOf,
  lengthOf,
  lengthOptions,
  NO_REMINDER,
  reminderOptions,
  untilFor,
  type Frequency,
} from '../schedule';
import type { PlanItem } from '../schemas';
import { ChoiceChips } from './ChoiceChips';
import { ItemSummary, WhatHappensNext } from './PlanDialogParts';

const TITLE_ID = 'add-to-plan-title';
const UNTIL_IN_PAST = 'until_in_past';
const REMINDERS = reminderOptions();
const DAY_CHOICES = DAYS.map(({ day, short, name }) => ({
  value: String(day),
  label: short,
  ariaLabel: name,
}));

export type PlanDialogItem = ReportPlanItem & { id: string };

type FormProps = {
  reportId: string;
  item: PlanDialogItem;
  /** "Recommended by Dr. Dieter · Week 4 check-in" */
  source: string;
  /** The next booked visit, for "Until my next visit". */
  nextVisitAt?: string;
  /** The member's zone from their account; else the browser's. */
  timeZone?: string | null;
  onClose: () => void;
  onSaved: (planItem: PlanItem, isChange: boolean) => void;
  onRemoved: () => void;
};

/** The dialog's content: mounted per opening, so it starts from the saved schedule each time. */
function PlanForm({ reportId, item, source, nextVisitAt, timeZone, ...handlers }: FormProps) {
  const saved = item.inPlan ?? undefined;
  const lengths = lengthOptions(
    item.suggestedWeeks ?? DEFAULT_SUGGESTED_WEEKS,
    Boolean(nextVisitAt),
  );
  const [frequency, setFrequency] = useState<Frequency>(
    saved ? frequencyOf(saved.days) : 'every_day',
  );
  const [picked, setPicked] = useState<number[]>(saved?.days ?? []);
  const [remindAt, setRemindAt] = useState(
    saved ? (saved.remindAt ?? NO_REMINDER) : DEFAULT_REMIND_AT,
  );
  const [length, setLength] = useState(
    saved ? lengthOf(saved, lengths) : (lengths[0]?.value ?? ''),
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [hasNoDays, setHasNoDays] = useState(false);
  const add = useAddPlanItem();
  const remove = useRemovePlanItem();
  const days = daysFor(frequency, picked);

  function togglePicked(value: string) {
    const day = Number(value);
    setHasNoDays(false);
    setPicked((list) => (list.includes(day) ? list.filter((d) => d !== day) : [...list, day]));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (days.length === 0) {
      setHasNoDays(true);
      return;
    }
    const zone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const body = {
      reportId,
      itemId: item.id,
      days,
      remindAt: remindAt === NO_REMINDER ? null : remindAt,
      until: untilFor(length, todayIn(zone)),
      timeZone: zone,
    };
    add.mutate(
      { body, idempotencyKey },
      { onSuccess: (planItem) => handlers.onSaved(planItem, Boolean(saved)) },
    );
  }

  const isBusy = add.isPending || remove.isPending;

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6 p-6 md:p-8">
      <DialogHeading id={TITLE_ID} title="Add to your plan" onClose={handlers.onClose} />
      <ItemSummary title={item.title} area={item.area} source={source} />
      <div>
        <ChoiceChips
          legend="How often"
          choices={FREQUENCIES}
          selected={[frequency]}
          onToggle={(value) => {
            setHasNoDays(false);
            setFrequency(value as Frequency);
          }}
        />
        {frequency === 'pick' && (
          <ChoiceChips
            legend="Which days"
            isLegendHidden
            type="checkbox"
            choices={DAY_CHOICES}
            selected={picked.map(String)}
            onToggle={togglePicked}
            chipClassName="w-13 justify-center px-0"
            className="mt-3"
          />
        )}
        {hasNoDays && (
          <p role="alert" className="mt-2 text-body-sm text-error-700">
            Pick at least one day.
          </p>
        )}
      </div>
      <SelectField
        label="Remind me at"
        options={REMINDERS}
        value={remindAt}
        onChange={(event) => setRemindAt(event.target.value)}
        hint="We’ll remind you each day it’s due. Choose how in Profile → Notifications."
      />
      <ChoiceChips
        legend="For how long"
        choices={lengths}
        selected={[length]}
        onToggle={setLength}
      />
      <WhatHappensNext days={days} remindAt={remindAt === NO_REMINDER ? null : remindAt} />
      {(add.isError || remove.isError) && (
        <Alert tone="error" title="That didn’t save">
          {getErrorCode(add.error) === UNTIL_IN_PAST
            ? 'That end date has already passed. Pick a longer time.'
            : 'Please check your connection and try again.'}
        </Alert>
      )}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {saved && (
          <Button
            variant="tertiary"
            size="md"
            className="mr-auto -ml-3 px-3 text-error-700"
            isLoading={remove.isPending}
            loadingLabel="Removing…"
            disabled={isBusy}
            onClick={() => remove.mutate(saved.planItemId, { onSuccess: handlers.onRemoved })}
          >
            Remove from my plan
          </Button>
        )}
        <Button variant="tertiary" size="md" disabled={isBusy} onClick={handlers.onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="md"
          isLoading={add.isPending}
          loadingLabel="Saving…"
          disabled={isBusy}
        >
          {saved ? 'Save changes' : 'Add to my plan'}
        </Button>
      </div>
    </form>
  );
}

type AddToPlanDialogProps = FormProps & { isOpen: boolean };

/** C·A2: add one of Dr. Dieter's recommendations to the plan, or change it once it's there. */
export function AddToPlanDialog({ isOpen, ...props }: AddToPlanDialogProps) {
  return (
    <Dialog isOpen={isOpen} onClose={props.onClose} labelledBy={TITLE_ID}>
      <PlanForm {...props} />
    </Dialog>
  );
}
