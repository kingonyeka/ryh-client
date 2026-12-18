'use client';

import { Button } from '@/components/ui/Button';
import { DocumentIcon, DownloadIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { openExternalPage } from '@/lib/navigate';

import { formatBytes } from '../../course-format';
import { useLessonDownloads, useResources } from '../../hooks/useLessonWork';

type ResourcesTabProps = {
  slug: string;
  lessonId: string;
  /** The course's workbook, for people who have the course. */
  hasWorkbook: boolean;
};

/** Files for this lesson, and the course's workbook. */
export function ResourcesTab({ slug, lessonId, hasWorkbook }: ResourcesTabProps) {
  const toast = useToast();
  const resources = useResources(slug, lessonId, true);
  const downloads = useLessonDownloads(slug, lessonId);
  const files = resources.data ?? [];

  return (
    <div className="flex flex-col gap-3">
      {resources.isPending && <p className="text-body-sm text-muted">Loading the files…</p>}
      {resources.isError && (
        <p className="text-body-sm text-muted">
          We couldn&apos;t load the files.{' '}
          <button
            type="button"
            onClick={() => void resources.refetch()}
            className="font-bold underline"
          >
            Try again
          </button>
        </p>
      )}
      {resources.isSuccess && files.length === 0 && !hasWorkbook && (
        <p className="text-body-sm text-muted">This lesson has no files.</p>
      )}
      {files.length > 0 && (
        <ul className="flex flex-col gap-3">
          {files.map((file) => (
            <li key={file.id}>
              {/* A link that expires, made for this person: opened, not shown. */}
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-lg border border-border bg-background p-4 hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus"
              >
                <DocumentIcon className="size-6 text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-semibold text-heading">
                    {file.name}
                  </span>
                  <span className="block text-caption text-muted">{formatBytes(file.bytes)}</span>
                </span>
                <DownloadIcon className="size-5 text-heading" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {hasWorkbook && (
        <Button
          variant="secondary"
          size="md"
          className="self-start"
          isLoading={downloads.workbook.isPending}
          loadingLabel="Getting the workbook…"
          onClick={() =>
            downloads.workbook.mutate(undefined, {
              onSuccess: ({ url }) => openExternalPage(url),
              onError: () =>
                toast.show({
                  title: "The workbook didn't open",
                  description: 'Please check your connection and try again.',
                }),
            })
          }
        >
          <DownloadIcon className="size-5" />
          Course workbook
        </Button>
      )}
    </div>
  );
}
