'use client';

import type { ReactNode } from 'react';

import type { ButtonVariant } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { courseHref, coursePreviewHref, useHasPreview } from '@/features/learning';

type CoursePreviewButtonProps = {
  /** None: the course isn't in the catalogue yet. */
  slug?: string;
  /** The course's page without playing anything ("Start the course"). */
  isPageOnly?: boolean;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

/**
 * Opens a course with its free preview playing. "Coming soon" until the catalogue says the course
 * is published with one, so it never leads to a missing page.
 */
export function CoursePreviewButton({
  slug,
  isPageOnly = false,
  variant,
  className,
  children,
}: CoursePreviewButtonProps) {
  const hasPreview = useHasPreview(slug);
  if (!slug || !hasPreview) {
    return (
      <ComingSoonButton variant={variant} className={className}>
        {children}
      </ComingSoonButton>
    );
  }
  return (
    <ButtonLink
      href={isPageOnly ? courseHref(slug) : coursePreviewHref(slug)}
      variant={variant}
      size="md"
      className={className}
    >
      {children}
    </ButtonLink>
  );
}
