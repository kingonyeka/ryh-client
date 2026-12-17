import Link from 'next/link';

import { CloseIcon, LockIcon } from '@/components/ui/icons';

import { HeaderBar } from './HeaderBar';
import { HelpLink } from './HelpLink';

type QuestionHeaderProps = { title: string; exit: { label: string; href: string } };

/** P2·01–09 and SC2 header: logo, what the questions are for, Help and the way out. */
export function QuestionHeader({ title, exit }: QuestionHeaderProps) {
  return (
    <HeaderBar
      centre={
        <p className="hidden items-center gap-2 text-body font-medium text-on-brand-muted lg:flex">
          <LockIcon className="size-4" />
          {title}
        </p>
      }
      end={
        <>
          <HelpLink className="hidden md:flex" />
          <Link
            href={exit.href}
            className="hidden h-10 items-center gap-2 rounded-md border border-on-brand/40 px-4 text-body font-semibold text-on-brand hover:bg-on-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:flex"
          >
            <CloseIcon className="size-4" />
            {exit.label}
          </Link>
        </>
      }
    />
  );
}
