'use client';

import { useState } from 'react';

import type { ContactKind } from '../../api';
import { ContactChangeDialog } from './ContactChangeDialog';

const LABEL: Record<ContactKind, string> = { email: 'email', phone: 'mobile number' };

type ChangeContactButtonProps = { kind: ContactKind; hasCurrent: boolean };

/** "Change" (or "Add") beside the email or mobile number, opening its dialog. */
export function ChangeContactButton({ kind, hasCurrent }: ChangeContactButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const verb = hasCurrent ? 'Change' : 'Add';

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="press rounded-sm text-body-sm font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {verb}
        <span className="sr-only"> {LABEL[kind]}</span>
      </button>
      <ContactChangeDialog
        kind={kind}
        hasCurrent={hasCurrent}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
