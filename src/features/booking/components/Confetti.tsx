import { cn } from '@/lib/utils';

// 14's confetti, as drawn: pieces around the card. They fall into place once when the page opens
// (newest fixes); with reduced motion they're simply there. Positions are a percentage of the area;
// colours are tokens.
const PIECES = [
  { top: 2, left: 23, color: 'bg-primary', isBar: true, turn: 'rotate-12' },
  { top: 6, left: 30, color: 'bg-navy-900', isBar: true, turn: 'rotate-45' },
  { top: 3, left: 37, color: 'bg-navy-900', isBar: false, turn: '' },
  { top: 8, left: 44, color: 'bg-warning-400', isBar: true, turn: '-rotate-45' },
  { top: 5, left: 56, color: 'bg-orange-100', isBar: false, turn: '' },
  { top: 9, left: 66, color: 'bg-navy-900', isBar: true, turn: '-rotate-45' },
  { top: 4, left: 76, color: 'bg-navy-900', isBar: true, turn: 'rotate-12' },
  { top: 12, left: 83, color: 'bg-slate-500', isBar: false, turn: '' },
  { top: 16, left: 20, color: 'bg-success-500', isBar: true, turn: '-rotate-12' },
  { top: 19, left: 26, color: 'bg-primary', isBar: true, turn: '-rotate-45' },
  { top: 22, left: 70, color: 'bg-warning-400', isBar: true, turn: 'rotate-45' },
  { top: 25, left: 80, color: 'bg-primary', isBar: true, turn: '' },
  { top: 30, left: 29, color: 'bg-slate-500', isBar: false, turn: '' },
  { top: 34, left: 74, color: 'bg-orange-100', isBar: true, turn: 'rotate-45' },
  { top: 36, left: 81, color: 'bg-success-300', isBar: false, turn: '' },
  { top: 42, left: 18, color: 'bg-warning-400', isBar: true, turn: 'rotate-12' },
  { top: 44, left: 29, color: 'bg-success-300', isBar: true, turn: '-rotate-45' },
  { top: 48, left: 79, color: 'bg-navy-900', isBar: false, turn: '' },
  { top: 52, left: 21, color: 'bg-success-500', isBar: false, turn: '' },
  { top: 55, left: 72, color: 'bg-primary', isBar: true, turn: '-rotate-12' },
  { top: 60, left: 82, color: 'bg-success-300', isBar: true, turn: 'rotate-12' },
  { top: 62, left: 26, color: 'bg-slate-500', isBar: true, turn: 'rotate-45' },
  { top: 66, left: 75, color: 'bg-warning-400', isBar: true, turn: '-rotate-45' },
] as const;

/** RS·03: the same pieces moved to the outer edges of a wide panel, over its whole height. */
function toEdge({ top, left }: { top: number; left: number }) {
  const isLeft = left < 50;
  return { top: top * 1.4, left: isLeft ? 2 + (left - 18) * 0.6 : 82 + (left - 56) * 0.6 };
}

type ConfettiProps = {
  /** For a panel whose content fills the middle. */
  isAtEdges?: boolean;
};

/** Each piece starts a little after the one before, in waves, so they don't land together. */
const STAGGER_MS = 60;
const WAVE = 8;

/** Decorative confetti behind 14's card, from the tablet size up (the mobile frame has none). */
export function Confetti({ isAtEdges = false }: ConfettiProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
      {PIECES.map(({ color, isBar, turn, ...place }, index) => {
        const { top, left } = isAtEdges ? toEdge(place) : place;
        return (
          <span
            key={`${top}-${left}`}
            style={{
              top: `${top}%`,
              left: `${left}%`,
              animationDelay: `${(index % WAVE) * STAGGER_MS}ms`,
            }}
            className={cn(
              'absolute rounded-full motion-safe:animate-confetti',
              isBar ? 'h-4 w-1' : 'size-3',
              color,
              turn,
            )}
          />
        );
      })}
    </div>
  );
}
