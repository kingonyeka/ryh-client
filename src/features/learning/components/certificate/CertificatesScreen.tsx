'use client';

import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { BackLink } from '@/components/ui/BackLink';
import { Button } from '@/components/ui/Button';
import { ChipButton } from '@/components/ui/ChipButton';
import { ShieldIcon } from '@/components/ui/icons';
import { useBackTarget } from '@/hooks/usePageHistory';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { useCertificates, useMyCourses } from '../../hooks/useLearning';
import { CERTIFICATES_HREF } from '../../learn-links';
import { closestToFinish } from '../../learn-view';
import {
  CertificateListRow,
  CertificatesEmpty,
  CertificatesSkeleton,
} from './CertificateListParts';

type Filter = 'all' | 'course' | 'program';

/** CT·01/02 `/certificates`: every certificate the member earned, or how to earn the first. */
export function CertificatesScreen() {
  const back = useBackTarget({ href: '/learn', label: 'Learn' });
  const account = useRequireAccount(CERTIFICATES_HREF);
  const isSignedIn = Boolean(account.data);
  const certificates = useCertificates(isSignedIn);
  const courses = useMyCourses(isSignedIn);
  const [filter, setFilter] = useState<Filter>('all');

  function content() {
    if (certificates.isLoadingError) {
      return (
        <Alert tone="error" title="We couldn't load your certificates" className="mt-8 max-w-140">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="md"
            className="mt-3 flex"
            onClick={() => void certificates.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (!certificates.data) return <CertificatesSkeleton />;

    const all = certificates.data;
    if (all.length === 0) {
      return <CertificatesEmpty closest={closestToFinish(courses.data?.inProgress ?? [])} />;
    }

    const count = (kind: Exclude<Filter, 'all'>) => all.filter((item) => item.kind === kind).length;
    const chips = [
      { key: 'all' as const, label: 'All', count: all.length },
      { key: 'course' as const, label: 'Courses', count: count('course') },
      { key: 'program' as const, label: '12-week program', count: count('program') },
    ].filter((chip) => chip.key === 'all' || chip.count > 0);
    const shown = filter === 'all' ? all : all.filter((item) => item.kind === filter);

    return (
      <>
        {chips.length > 2 && (
          <div
            role="group"
            aria-label="Show certificates"
            className="mt-8 scrollbar-none flex gap-3 overflow-x-auto"
          >
            {chips.map((chip) => (
              <ChipButton
                key={chip.key}
                isSelected={filter === chip.key}
                onClick={() => setFilter(chip.key)}
              >
                {chip.label} · {chip.count}
              </ChipButton>
            ))}
          </div>
        )}
        <ul className="mt-8 flex flex-col gap-4">
          {shown.map((certificate) => (
            <CertificateListRow key={certificate.id} certificate={certificate} />
          ))}
        </ul>
        <p className="mt-14 flex items-center gap-4 px-5 text-body text-muted">
          <ShieldIcon aria-hidden="true" className="size-5 shrink-0" />
          Each certificate has its own link. Anyone you send it to can check it&apos;s real, without
          signing in.
        </p>
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-16 md:px-8 lg:px-page lg:pt-10">
      <BackLink {...back} />
      <h1 className="mt-10 text-h1-mobile text-heading md:text-tagline">Your certificates</h1>
      <p className="mt-4 text-body-lg text-muted">
        Every certificate you&apos;ve earned. Open one to download it or share the link.
      </p>
      {content()}
    </main>
  );
}
