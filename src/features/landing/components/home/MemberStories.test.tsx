import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { STORY_INTERVAL_MS } from '../../content/stories';

import { MemberStories } from './MemberStories';

const CARD_PX = 300;
const scrollTo = jest.fn();

// jsdom has no layout: give the row and its cards a width so "how many fit" can be measured.
function layOut(visibleCards: number) {
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(CARD_PX);
  jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(CARD_PX * visibleCards);
  Element.prototype.scrollTo = scrollTo;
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

function lastScrollLeft() {
  return scrollTo.mock.lastCall?.[0]?.left;
}

describe('MemberStories', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    scrollTo.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'scrollTo');
  });

  it('shows every story with its quote, name and photo', () => {
    layOut(3);
    setup();

    expect(
      screen.getByRole('heading', { level: 2, name: 'Real people. Real lives.' }),
    ).toBeVisible();
    expect(screen.getAllByRole('figure')).toHaveLength(3);
    expect(screen.getByText(/A1c went from 7.4 to 5.9/)).toBeVisible();
    expect(screen.getByText('Monica')).toBeVisible();
    expect(screen.getByRole('img', { name: /Markus before and after/ })).toBeVisible();
  });

  it('disables the arrows and stays still when all the stories fit', async () => {
    layOut(3);
    const user = setup();

    const next = screen.getByRole('button', { name: 'Next stories' });
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Previous stories' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.queryByRole('button', { name: /^(Pause|Play) stories$/ })).toBeNull();

    await user.click(next);
    act(() => {
      jest.advanceTimersByTime(STORY_INTERVAL_MS * 2);
    });
    expect(lastScrollLeft()).toBe(0);
  });

  it('steps with the arrows, wrapping at both ends, where only one fits', async () => {
    layOut(1);
    const user = setup();

    await user.click(screen.getByRole('button', { name: 'Next stories' }));
    expect(lastScrollLeft()).toBe(CARD_PX);
    await user.click(screen.getByRole('button', { name: 'Previous stories' }));
    await user.click(screen.getByRole('button', { name: 'Previous stories' }));
    expect(lastScrollLeft()).toBe(CARD_PX * 2);
  });

  it('moves on by itself and stops with the pause button', async () => {
    layOut(1);
    const user = setup();

    act(() => {
      jest.advanceTimersByTime(STORY_INTERVAL_MS);
    });
    expect(lastScrollLeft()).toBe(CARD_PX);

    await user.click(screen.getByRole('button', { name: 'Pause stories' }));
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    act(() => {
      jest.advanceTimersByTime(STORY_INTERVAL_MS * 2);
    });
    expect(lastScrollLeft()).toBe(CARD_PX);
    expect(screen.getByText('Showing story 2 of 3')).toHaveAttribute('aria-live', 'polite');
  });

  it('carries on from a story reached by swiping', () => {
    layOut(1);
    setup();
    const row = screen.getByRole('list');

    Object.defineProperty(row, 'scrollLeft', { configurable: true, value: CARD_PX * 2 });
    fireEvent(row, new Event('scrollend'));

    expect(lastScrollLeft()).toBe(CARD_PX * 2);
  });
});
