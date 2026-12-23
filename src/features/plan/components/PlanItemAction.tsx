'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import type { ReportPlanItem } from '@/features/reports';
import { useAccount } from '@/hooks/useAccount';

import { useRemovePlanItem } from '../hooks/usePlan';
import { HOME_TODAY_HREF } from '../links';
import { formatReminder, scheduleLine } from '../schedule';
import type { PlanItem } from '../schemas';
import { AddToPlanDialog, type PlanDialogItem } from './AddToPlanDialog';

type PlanItemActionProps = {
  reportId: string;
  item: ReportPlanItem;
  /** "Recommended by Dr. Dieter · Week 4 check-in" */
  source: string;
  nextVisitAt?: string;
};

function addedText({ remindAt }: PlanItem) {
  return remindAt
    ? `You’ll see it in Today on Home, with a reminder at ${formatReminder(remindAt)}.`
    : 'You’ll see it in Today on Home.';
}

/**
 * C·A1, beside each recommendation: "Add to my plan" (C·A2's dialog, then C·A3's toast), or
 * "In your plan" with its schedule and a way to change it.
 */
export function PlanItemAction({ reportId, item, source, nextVisitAt }: PlanItemActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const account = useAccount();
  const toast = useToast();
  const router = useRouter();
  const undo = useRemovePlanItem();
  const { id } = item;
  if (!id) return null;
  const dialogItem: PlanDialogItem = { ...item, id };

  function handleSaved(planItem: PlanItem, isChange: boolean) {
    setIsOpen(false);
    if (isChange) {
      toast.show({ title: 'Plan updated', description: addedText(planItem) });
      return;
    }
    toast.show({
      title: 'Added to your plan',
      description: addedText(planItem),
      action: { label: 'View my plan', onClick: () => router.push(HOME_TODAY_HREF) },
      secondaryAction: { label: 'Undo', onClick: () => undo.mutate(planItem.id) },
    });
  }

  function handleRemoved() {
    setIsOpen(false);
    toast.show({ title: 'Removed from your plan' });
  }

  return (
    <>
      {item.inPlan ? (
        <div className="flex flex-col items-start gap-1 @3xl:items-end">
          <p className="flex items-center gap-1.5 rounded-md bg-success-subtle px-2.5 py-1 text-caption font-semibold text-success-strong">
            <CheckIcon className="size-3.5" strokeWidth={2.5} />
            In your plan
          </p>
          <p className="flex flex-wrap items-center gap-x-2 text-caption text-muted">
            {scheduleLine(item.inPlan)}
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="rounded-sm font-semibold text-action-text underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Change<span className="sr-only"> ({item.title})</span>
            </button>
          </p>
        </div>
      ) : (
        <Button variant="secondary" size="sm" className="shrink-0" onClick={() => setIsOpen(true)}>
          Add to my plan<span className="sr-only"> ({item.title})</span>
        </Button>
      )}
      <AddToPlanDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        reportId={reportId}
        item={dialogItem}
        source={source}
        nextVisitAt={nextVisitAt}
        timeZone={account.data?.timeZone}
        onSaved={handleSaved}
        onRemoved={handleRemoved}
      />
    </>
  );
}
