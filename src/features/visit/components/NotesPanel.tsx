'use client';

import { SessionNotes } from '@/features/notes';

import { CallPanel } from './CallPanel';
import { QuestionPrompt } from './QuestionPrompt';

type NotesPanelProps = {
  bookingId: string;
  doctorName: string;
  /** Dr. Dieter's questions still to answer: on small screens this panel covers the call's own prompt. */
  unanswered: number;
  isOpen: boolean;
  onAnswer: () => void;
  onClose: () => void;
};

/** The patient's own notes during the call. */
export function NotesPanel({
  bookingId,
  doctorName,
  unanswered,
  isOpen,
  onAnswer,
  onClose,
}: NotesPanelProps) {
  return (
    <CallPanel
      label="Notes"
      title="Your notes"
      subtitle="Find them in My notes after the call"
      isOpen={isOpen}
      onClose={onClose}
    >
      {isOpen && unanswered > 0 && (
        <QuestionPrompt doctorName={doctorName} onAnswer={onAnswer} className="lg:hidden" />
      )}
      <SessionNotes target={{ kind: 'consultation', bookingId }} isShown={isOpen} />
    </CallPanel>
  );
}
