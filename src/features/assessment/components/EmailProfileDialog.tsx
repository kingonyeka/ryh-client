'use client';

import { useId, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/ToastProvider';
import { getFieldErrors } from '@/lib/api-client';
import { emailSchema } from '@/lib/email-schema';

import { emailErrorMessage, useEmailProfile } from '../hooks/useProfileFile';

type EmailProfileDialogProps = {
  assessmentId: string;
  isOpen: boolean;
  onClose: () => void;
};

/** Guests choose where "Email me my profile" goes (not designed; copy approved by the user). */
export function EmailProfileDialog({ assessmentId, isOpen, onClose }: EmailProfileDialogProps) {
  const titleId = useId();
  const toast = useToast();
  const send = useEmailProfile(assessmentId);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [emailError, setEmailError] = useState<string>();

  function handleClose() {
    send.reset();
    setEmailError(undefined);
    onClose();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message);
      return;
    }
    setEmailError(undefined);
    const name = fullName.trim();
    send.mutate(
      { email: parsed.data, ...(name && { fullName: name }) },
      {
        onSuccess: ({ sentTo }) => {
          toast.show({ title: `We've sent it to ${sentTo}` });
          handleClose();
        },
      },
    );
  }

  const apiEmailError = getFieldErrors(send.error).email;

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} labelledBy={titleId}>
      <form noValidate onSubmit={handleSubmit} className="px-6 pt-8 pb-8 md:px-10">
        <h2 id={titleId} className="text-h3 text-heading">
          Email me my profile
        </h2>
        <p className="mt-2 text-body text-muted">
          We&apos;ll send your profile as a PDF to this address, and won&apos;t use it for anything
          else.
        </p>
        {send.isError && !apiEmailError && (
          <Alert tone="error" title="Your profile wasn't sent" className="mt-5">
            {emailErrorMessage(send.error)}
          </Alert>
        )}
        <TextField
          className="mt-5"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError ?? apiEmailError}
        />
        <TextField
          className="mt-4"
          label="Full name (optional)"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
        />
        <div className="mt-6 flex flex-col-reverse gap-3 md:flex-row md:justify-end">
          <Button variant="secondary" size="md" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="md"
            isLoading={send.isPending}
            loadingLabel="Sending your profile…"
          >
            Send my profile
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
