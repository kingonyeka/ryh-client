// Measured on A1 at 1440: the ink of "Reclaim your health" spans 1292px from 11px inside the
// 1280px content box (so it runs past its right edge) and is 147px from ascender to descender.
// SVG text with a fixed advance width keeps that at every screen size. The advance width
// includes the letters' side bearings, so it is a little wider than the ink and starts earlier.
const CONTENT_WIDTH = 1280;
const ADVANCE_START = 3;
const ADVANCE_WIDTH = 1306;
const INK_HEIGHT = 147;
const BASELINE = 112;
const FONT_SIZE = 150;

/** The giant faded "Reclaim your health" at the foot of every public page. Decorative. */
export function FooterWordmark() {
  return (
    <svg
      viewBox={`0 0 ${CONTENT_WIDTH} ${INK_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
      className="block w-full overflow-visible"
    >
      <text
        x={ADVANCE_START}
        y={BASELINE}
        textLength={ADVANCE_WIDTH}
        lengthAdjust="spacingAndGlyphs"
        fontSize={FONT_SIZE}
        className="fill-on-brand/10 font-extrabold"
      >
        Reclaim your health
      </text>
    </svg>
  );
}
