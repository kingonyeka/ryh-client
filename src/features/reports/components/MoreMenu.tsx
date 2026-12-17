'use client';

import Link from 'next/link';

import { buttonClasses } from '@/components/ui/Button';
import {
  ChevronDownIcon,
  DocumentIcon,
  DownloadIcon,
  PrintIcon,
  SendIcon,
} from '@/components/ui/icons';
import { useMenu } from '@/hooks/useMenu';
import { cn } from '@/lib/utils';

import type { ReportFile } from '../hooks/useReportFile';
import { PRINT_PARAM } from '../links';

const ITEM_CLASSES =
  'flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-label text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus disabled:cursor-progress';

type MoreMenuProps = { file: ReportFile; documentHref: string };

/** P2·32 "More": saving, sharing, reading or printing the report as a document. */
export function MoreMenu({ file: { download, share }, documentHref }: MoreMenuProps) {
  const { isOpen, close, buttonRef, menuRef, buttonProps, menuProps } = useMenu();
  const isBusy = download.isPending || share.isPending;

  const actions = [
    { label: 'Download PDF', Icon: DownloadIcon, run: () => download.mutate() },
    { label: 'Share', Icon: SendIcon, run: () => share.mutate() },
  ];
  const links = [
    { label: 'View as a document', Icon: DocumentIcon, href: documentHref },
    { label: 'Print', Icon: PrintIcon, href: `${documentHref}?${PRINT_PARAM}=1` },
  ];

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        {...buttonProps}
        aria-busy={isBusy || undefined}
        className={cn(buttonClasses({ variant: 'secondary', size: 'md' }), 'w-full gap-2 px-6')}
      >
        More
        <ChevronDownIcon className="size-4" />
      </button>
      {isOpen && (
        <div
          ref={menuRef}
          {...menuProps}
          className="absolute top-full left-0 z-20 mt-2 w-60 rounded-lg border border-border bg-background p-2 shadow-raised md:right-0 md:left-auto"
        >
          {actions.map(({ label, Icon, run }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={isBusy}
              onClick={() => {
                close();
                run();
              }}
              className={ITEM_CLASSES}
            >
              <Icon />
              {label}
            </button>
          ))}
          {links.map(({ label, Icon, href }) => (
            <Link key={label} href={href} role="menuitem" tabIndex={-1} className={ITEM_CLASSES}>
              <Icon />
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
