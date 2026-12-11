'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';

import { emailErrorMessage, useDownloadProfilePdf, useEmailProfile } from '../hooks/useProfileFile';
import { REVIEW_HREF } from '../questions';

import { EmailProfileDialog } from './EmailProfileDialog';

type ProfileActionsProps = {
  assessmentId: string;
  /** Members get it at their account email straight away; guests say where. */
  isMember: boolean;
  /** Email and PDF are only for people who have paid (user, 2026-12-11); otherwise hidden. */
  canGetFile: boolean;
};

/** P2·10 foot: back to the answers, the disclaimer, and (once they've paid) email and PDF. */
export function ProfileActions({ assessmentId, isMember, canGetFile }: ProfileActionsProps) {
  const toast = useToast();
  const email = useEmailProfile(assessmentId);
  const pdf = useDownloadProfilePdf(assessmentId);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  function handleEmail() {
    if (!isMember) {
      setIsDialogOpen(true);
      return;
    }
    email.mutate(undefined, {
      onSuccess: ({ sentTo }) => toast.show({ title: `We've sent it to ${sentTo}` }),
      onError: (error) =>
        toast.show({ title: "Your profile wasn't sent", description: emailErrorMessage(error) }),
    });
  }

  function handleDownload() {
    pdf.mutate(undefined, {
      onError: () =>
        toast.show({
          title: "We couldn't download your profile",
          description: 'Please check your connection and try again.',
        }),
    });
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
      <Link
        href={REVIEW_HREF}
        className="inline-flex items-center gap-2 rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:px-4"
      >
        <ArrowLeftIcon className="size-4" />
        Back to my answers
      </Link>
      <p className="text-caption text-muted md:flex-1 md:text-center">
        An educational profile, not a diagnosis. Dr. Dieter confirms what&apos;s right for you.
      </p>
      {canGetFile && (
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-2">
          <Button
            variant="tertiary"
            size="md"
            isLoading={email.isPending}
            loadingLabel="Sending your profile…"
            onClick={handleEmail}
          >
            Email me my profile
          </Button>
          <Button
            variant="secondary"
            size="md"
            isLoading={pdf.isPending}
            loadingLabel="Downloading your profile…"
            onClick={handleDownload}
          >
            Download PDF
          </Button>
        </div>
      )}
      {canGetFile && (
        <EmailProfileDialog
          assessmentId={assessmentId}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </div>
  );
}
