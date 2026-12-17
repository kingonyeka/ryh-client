import { placeCard } from './place-card';

const CARD = { width: 380, height: 300 };
const DESKTOP = { width: 1440, height: 1024 };
const PHONE = { width: 393, height: 852 };

describe('placeCard', () => {
  it('goes beside a tall card when there is room', () => {
    const { top, left, line } = placeCard(
      { top: 328, left: 80, width: 410, height: 460 },
      CARD,
      DESKTOP,
    );

    expect([top, left]).toEqual([376, 538]);
    expect(line).toEqual({ from: [498, 396], to: [538, 416] });
  });

  it('goes under a tab, and stays on the screen', () => {
    const underTab = placeCard({ top: 16, left: 677, width: 100, height: 40 }, CARD, DESKTOP);
    expect([underTab.top, underTab.left]).toEqual([104, 537]);

    const underMenu = placeCard({ top: 14, left: 1270, width: 122, height: 44 }, CARD, DESKTOP);
    expect(underMenu.left).toBe(1440 - 380 - 16);
  });

  it('goes over the bottom tab bar on phones', () => {
    const card = { width: 361, height: 234 };
    const { top, line } = placeCard({ top: 788, left: 207, width: 40, height: 40 }, card, PHONE);

    expect(top).toBe(788 - 8 - 40 - 234);
    expect(line?.to[1]).toBe(740);
  });

  it('sits at the bottom, with no line, over something as tall as the screen', () => {
    const { top, line } = placeCard(
      { top: 96, left: 24, width: 345, height: 700 },
      { width: 361, height: 254 },
      PHONE,
    );

    expect(top).toBe(852 - 254 - 16);
    expect(line).toBeUndefined();
  });

  it('is centred with nothing to light up', () => {
    expect(placeCard(undefined, CARD, DESKTOP)).toEqual({ top: 362, left: 530 });
  });
});
