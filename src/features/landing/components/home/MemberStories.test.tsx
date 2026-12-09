import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { MEMBER_STORIES, STORY_INTERVAL_MS } from '../../content/stories';

import { MemberStories } from './MemberStories';

const CARD_PX = 300;
const COUNT = MEMBER_STORIES.length;
// The row rests in its second copy of the stories.
const MIDDLE_START = COUNT;
// Browsers without `scrollend` treat a pause in scrolling as the end of a swipe.
const SETTLE_MS = 200;
const scrollTo = jest.fn();

// jsdom has no layout: give every card a width so positions can be worked out.
function layOut() {
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(CARD_PX);
  Element.prototype.scrollTo = scrollTo;
}

function onScreen() {
  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    value: class {
      constructor(private readonly onChange: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.onChange([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  });
}

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <MemberStories />
      <button type="button">Elsewhere</button>
    </>,
  );
  return user;
}

function scrolledTo() {
  return scrollTo.mock.calls.map(([options]) => (options as ScrollToOptions).left);
}

function lastScrollLeft() {
  return scrolledTo().at(-1);
}

function swipeTo(left: number) {
  const row = screen.getByRole('list');
  Object.defineProperty(row, 'scrollLeft', { configurable: true, value: left });
  fireEvent(row, new Event('scrollend'));
  fireEvent.scroll(row);
  act(() => {
    jest.advanceTimersByTime(SETTLE_MS);
  });
}

describe('MemberStories', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    scrollTo.mockClear();
    layOut();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'scrollTo');
    Reflect.deleteProperty(window, 'IntersectionObserver');
  });

  it('tells screen readers each story once, in its quote box with name and role', () => {
    setup();

    expect(
      screen.getByRole('heading', { level: 2, name: 'Real people. Real lives.' }),
    ).toBeVisible();
    // The row repeats the stories to loop; only one copy is exposed.
    const figures = screen.getAllByRole('figure');
    expect(figures).toHaveLength(COUNT);
    expect(figures[0]).toHaveTextContent(
      '“My blood pressure was normal and my A1c went from 7.4 to 5.9.”Kim · Nashville, MichiganProgram participant',
    );
    expect(screen.getByRole('img', { name: /Markus before and after/ })).toBeVisible();
    // It starts at the first story of the middle copy.
    expect(lastScrollLeft()).toBe(MIDDLE_START * CARD_PX);
  });

  it('steps with the arrows and loops round in both directions without end', async () => {
    const user = setup();
    const next = screen.getByRole('button', { name: 'Next story' });

    await user.click(next);
    expect(lastScrollLeft()).toBe((MIDDLE_START + 1) * CARD_PX);
    await user.click(next);
    await user.click(next);
    // Past the last story it carries on to the first, still moving forwards.
    expect(lastScrollLeft()).toBe((MIDDLE_START + COUNT) * CARD_PX);
    scrollTo.mockClear();
    await user.click(next);
    // Jumps back to the middle copy unseen, then moves on.
    expect(scrolledTo()).toEqual([MIDDLE_START * CARD_PX, (MIDDLE_START + 1) * CARD_PX]);

    await user.click(screen.getByRole('button', { name: 'Previous story' }));
    await user.click(screen.getByRole('button', { name: 'Previous story' }));
    expect(lastScrollLeft()).toBe((MIDDLE_START - 1) * CARD_PX);
  });

  it('moves on by itself while on screen, and stops with the pause button', async () => {
    onScreen();
    const user = setup();

    act(() => {
      jest.advanceTimersByTime(STORY_INTERVAL_MS);
    });
    expect(lastScrollLeft()).toBe((MIDDLE_START + 1) * CARD_PX);

    await user.click(screen.getByRole('button', { name: 'Pause stories' }));
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    act(() => {
      jest.advanceTimersByTime(STORY_INTERVAL_MS * 3);
    });
    expect(lastScrollLeft()).toBe((MIDDLE_START + 1) * CARD_PX);
    expect(screen.getByText('Showing story 2 of 3')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Play stories' })).toBeVisible();
  });

  it('waits while the section is off screen', () => {
    setup();

    act(() => {
      jest.advanceTimersByTime(STORY_INTERVAL_MS * 3);
    });
    expect(lastScrollLeft()).toBe(MIDDLE_START * CARD_PX);
  });

  it('settles a swipe into the middle copy and carries on from that story', async () => {
    const user = setup();

    // Swiped to the second story of the third copy.
    swipeTo((2 * COUNT + 1) * CARD_PX);
    expect(lastScrollLeft()).toBe((MIDDLE_START + 1) * CARD_PX);
    expect(screen.getByText('Showing story 2 of 3')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next story' }));
    expect(lastScrollLeft()).toBe((MIDDLE_START + 2) * CARD_PX);
  });

  it('ignores a move cut short by a quick second click, but not the visitor taking over', async () => {
    const user = setup();
    const next = screen.getByRole('button', { name: 'Next story' });

    await user.click(next);
    // The first move was interrupted half way: that is not where the row should settle.
    swipeTo((MIDDLE_START + 0.5) * CARD_PX);
    expect(screen.getByText('Showing story 2 of 3')).toBeInTheDocument();

    // A touch on the row hands it to the visitor: where they stop now counts.
    fireEvent.pointerDown(screen.getByRole('list'));
    swipeTo((MIDDLE_START + 2) * CARD_PX);
    expect(screen.getByText('Showing story 3 of 3')).toBeInTheDocument();
  });
});
