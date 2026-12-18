import { DocumentIcon } from '@/components/ui/icons';
import { LiveAudio, LiveVideo } from '@/features/visit';
import { cn } from '@/lib/utils';

import type { Classmate } from '../../class-call';

const STRIP_SHOWN = 6;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** Everyone's sound but your own. */
export function RoomAudio({
  people,
  speakerId,
}: {
  people: readonly Classmate[];
  speakerId?: string;
}) {
  return (
    <>
      {people.map((person) =>
        person.audio ? (
          <LiveAudio key={person.id} track={person.audio} speakerId={speakerId} />
        ) : null,
      )}
    </>
  );
}

type StageProps = {
  /** Dr. Dieter, or whoever is speaking when he isn't there. */
  focus: Classmate | undefined;
  caption: string | undefined;
  showCaptions: boolean;
};

/** The big picture (MT·06): the host, or what they share. */
export function Stage({ focus, caption, showCaptions }: StageProps) {
  const track = focus?.screen ?? focus?.video;
  return (
    <div className="relative min-h-60 flex-1 overflow-hidden rounded-lg border-2 border-success-strong bg-navy-800">
      {track && focus ? (
        <LiveVideo
          track={track}
          isMirrored={focus.isYou && !focus.screen}
          label={focus.screen ? `${focus.name}'s screen` : focus.name}
          className={focus.screen ? 'object-contain' : undefined}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-body text-on-brand-muted">
          {focus ? `${focus.name}'s camera is off` : 'Waiting for Dr. Dieter to join…'}
        </div>
      )}
      {focus && (
        <div className="absolute top-3 left-3 flex flex-col items-start gap-2">
          <p className="flex items-center gap-2 rounded-md bg-navy-950 px-3 py-1.5 text-body-sm font-semibold text-on-brand">
            {focus.name}
            {focus.isHost && (
              <span className="rounded-sm bg-primary px-1.5 text-caption text-on-primary">
                Host
              </span>
            )}
          </p>
          {focus.screen && (
            <p className="flex items-center gap-2 rounded-md bg-navy-950 px-3 py-1.5 text-caption text-on-brand">
              <DocumentIcon className="size-4" />
              Sharing their screen
            </p>
          )}
        </div>
      )}
      {showCaptions && caption && (
        <p className="absolute inset-x-6 bottom-4 mx-auto w-fit max-w-full rounded-md bg-navy-950/90 px-4 py-2 text-center text-body text-on-brand">
          {caption}
        </p>
      )}
    </div>
  );
}

/** A classmate's square: their video or initials, name, raised hand and reaction. */
function Tile({ person }: { person: Classmate }) {
  return (
    <li
      className={cn(
        'relative h-31 w-34 shrink-0 overflow-hidden rounded-md bg-navy-800',
        person.handSince !== null && 'ring-2 ring-primary',
      )}
    >
      {person.video ? (
        <LiveVideo track={person.video} isMirrored={person.isYou} label={person.name} />
      ) : (
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-navy-100 text-label font-semibold text-heading"
        >
          {initials(person.name)}
        </span>
      )}
      {person.handSince !== null && (
        <span className="absolute top-2 left-2 rounded-sm bg-primary px-2 py-0.5 text-caption font-semibold text-on-primary">
          Hand up
        </span>
      )}
      {person.reaction && (
        <span
          role="img"
          aria-label={`${person.name} reacted ${person.reaction}`}
          className="absolute top-2 right-2 text-h3"
        >
          {person.reaction}
        </span>
      )}
      <span className="absolute bottom-2 left-2 rounded-sm bg-navy-950 px-2 py-0.5 text-caption text-on-brand">
        {person.isYou ? `${person.name} (you)` : person.name}
      </span>
    </li>
  );
}

/** The row under the picture: you first, then classmates; "+8 more" past six. */
export function ClassmateStrip({ people }: { people: readonly Classmate[] }) {
  const shown = people.slice(0, STRIP_SHOWN);
  const more = people.length - shown.length;
  return (
    <ul aria-label="Classmates" className="scrollbar-none flex gap-3 overflow-x-auto">
      {shown.map((person) => (
        <Tile key={person.id} person={person} />
      ))}
      {more > 0 && (
        <li className="flex h-31 w-34 shrink-0 flex-col items-center justify-center gap-1 rounded-md bg-navy-800 text-on-brand">
          <span className="text-title">+{more}</span>
          <span className="text-caption">{more} more</span>
        </li>
      )}
    </ul>
  );
}
