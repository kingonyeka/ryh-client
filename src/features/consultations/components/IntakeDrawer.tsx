'use client';

import { Drawer } from '@/components/ui/Drawer';

import type { Intake } from '../schemas';
import { IntakeForm, IntakeSummary } from './IntakeForm';

type IntakeDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  intake: Intake;
  /** "Answer the 3-question check-in" */
  title: string;
  clinician: string;
};

/** C·A4's check-in row opens this: Dr. Dieter's questions, or what was said once the call began. */
export function IntakeDrawer({
  isOpen,
  onClose,
  bookingId,
  intake,
  title,
  clinician,
}: IntakeDrawerProps) {
  return (
    <Drawer isOpen={isOpen} onClose={onClose} eyebrow={`From ${clinician}`} title={title}>
      {isOpen &&
        (intake.editable ? (
          <IntakeForm bookingId={bookingId} intake={intake} onSent={onClose} />
        ) : (
          <IntakeSummary questions={intake.questions} />
        ))}
    </Drawer>
  );
}
