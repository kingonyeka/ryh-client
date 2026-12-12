import { storyLineAt } from './story-progress';

const STOPS = [0, 100, 200, 300];

describe('storyLineAt', () => {
  it('starts on the first step before the reader gets there', () => {
    expect(storyLineAt(-50, STOPS)).toEqual({ tip: 0, activeIndex: 0 });
  });

  it('holds at each dot for a while before moving on', () => {
    expect(storyLineAt(30, STOPS)).toEqual({ tip: 0, activeIndex: 0 });
    expect(storyLineAt(130, STOPS)).toEqual({ tip: 100, activeIndex: 1 });
  });

  it('eases towards the next dot, keeping the step it left active', () => {
    const halfway = storyLineAt(70, STOPS);
    expect(halfway.tip).toBeCloseTo(50);
    expect(halfway.activeIndex).toBe(0);
    expect(storyLineAt(95, STOPS).tip).toBeGreaterThan(95);
  });

  it('only reaches the last step at its dot', () => {
    expect(storyLineAt(299, STOPS).activeIndex).toBe(2);
    expect(storyLineAt(300, STOPS)).toEqual({ tip: 300, activeIndex: 3 });
    expect(storyLineAt(900, STOPS)).toEqual({ tip: 300, activeIndex: 3 });
  });

  it('copes with a single dot, or none', () => {
    expect(storyLineAt(40, [0])).toEqual({ tip: 0, activeIndex: 0 });
    expect(storyLineAt(40, [])).toEqual({ tip: 0, activeIndex: 0 });
  });
});
