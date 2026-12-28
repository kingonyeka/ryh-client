'use client';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { DocumentIcon } from '@/components/ui/icons';
import { LEARN_HREFS, lessonHref, useMyCourses } from '@/features/learning';

import { SourceTile } from './SourceTile';

// Notes during a call or a class come with the next slice (references/notes/plan.md), so the
// tips say what works today.
const TIPS = [
  {
    source: 'courses',
    title: 'In a lesson',
    text: 'Click Notes under the video and type. The time is saved for you.',
  },
  {
    source: 'consultations',
    title: 'About a consultation',
    text: 'Click New note and choose the call. Add one before it or after it ends.',
  },
  {
    source: 'classes',
    title: 'About a coaching class',
    text: 'Click New note and choose the class the note is about.',
  },
] as const;

/** MN·05: no notes at all, and how to write the first one. */
export function NotesEmpty({ onNewNote }: { onNewNote: () => void }) {
  const courses = useMyCourses();
  const next = courses.data?.continue;

  return (
    <div className="flex flex-col gap-5">
      <section
        aria-labelledby="no-notes-title"
        className="flex flex-col items-center rounded-lg border border-border bg-background px-6 py-16 text-center"
      >
        <span
          aria-hidden="true"
          className="flex size-16 items-center justify-center rounded-lg bg-accent-subtle text-accent"
        >
          <DocumentIcon className="size-8" />
        </span>
        <h2 id="no-notes-title" className="mt-5 text-h2 text-heading">
          No notes yet
        </h2>
        <p className="mt-5 max-w-130 text-body-md text-muted">
          Notes you write in a lesson, a coaching class or a consultation will all show up here.
          Lesson notes save the time in the video, so you can jump straight back.
        </p>
        <div className="mt-4 flex w-full flex-col justify-center gap-3 md:flex-row *:md:w-46">
          <ButtonLink
            href={next ? lessonHref(next.course.slug, next.lesson.id) : LEARN_HREFS.all}
            size="md"
          >
            {next ? 'Resume your course' : 'Browse courses'}
          </ButtonLink>
          <Button variant="secondary" size="md" onClick={onNewNote}>
            New note
          </Button>
        </div>
      </section>
      <ul className="grid gap-4 md:grid-cols-3">
        {TIPS.map(({ source, title, text }) => (
          <li key={title} className="rounded-lg border border-border bg-background p-5">
            <SourceTile source={source} />
            <h3 className="mt-2 text-body-md font-bold text-heading">{title}</h3>
            <p className="mt-1 text-caption text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
