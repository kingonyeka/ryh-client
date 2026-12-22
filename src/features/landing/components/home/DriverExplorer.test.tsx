import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DriverExplorer } from './DriverExplorer';

function panel() {
  return screen.getByRole('tabpanel');
}

function tab(name: string) {
  return screen.getByRole('tab', { name: new RegExp(name) });
}

describe('DriverExplorer', () => {
  it('opens on the first driver: list, photo and the open driver card', () => {
    render(<DriverExplorer />);

    expect(screen.getAllByRole('tab')).toHaveLength(6);
    expect(tab('Blood sugar & insulin')).toHaveAttribute('aria-selected', 'true');
    expect(panel()).toHaveAccessibleName(/Blood sugar & insulin/);
    // On the photo, and in the details card where phones (no photo) see it.
    expect(screen.getAllByText('Driver 01 of 06')).toHaveLength(2);
    expect(screen.getByRole('img', { name: /checking her blood sugar/ })).toBeVisible();
    const content = within(panel());
    expect(content.getByRole('heading', { level: 3, name: 'Blood sugar & insulin' })).toBeVisible();
    expect(content.getByRole('heading', { level: 4, name: 'You might notice' })).toBeVisible();
    expect(content.getByText('Tired or foggy after lunch')).toBeVisible();
    expect(content.getByText('Protein first at each meal')).toBeVisible();
    expect(content.getByRole('link', { name: 'Take the free assessment' })).toHaveAttribute(
      'href',
      '/assessment',
    );
  });

  describe('moving on by itself', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
      Reflect.deleteProperty(window, 'IntersectionObserver');
      Reflect.deleteProperty(window, 'matchMedia');
    });

    function onScreen() {
      Object.defineProperty(window, 'IntersectionObserver', {
        configurable: true,
        value: class {
          constructor(
            private readonly onChange: (entries: { isIntersecting: boolean }[]) => void,
          ) {}
          observe() {
            this.onChange([{ isIntersecting: true }]);
          }
          disconnect() {}
        },
      });
    }

    it('shows the next driver every 6 seconds while on screen, with a filling line', () => {
      onScreen();
      render(<DriverExplorer />);

      expect(screen.getByTestId('driver-progress')).toHaveStyle({
        animationDuration: '6000ms',
        animationPlayState: 'running',
      });
      // Phones have no list, so the card shows the same timer.
      expect(screen.getByTestId('driver-card-progress')).toHaveStyle({
        animationDuration: '6000ms',
        animationPlayState: 'running',
      });
      act(() => jest.advanceTimersByTime(6000));
      expect(tab('Belly & visceral fat')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('button', { name: 'Pause drivers' })).toBeVisible();
    });

    it('waits while the section is off screen', () => {
      render(<DriverExplorer />);

      act(() => jest.advanceTimersByTime(60_000));
      expect(tab('Blood sugar & insulin')).toHaveAttribute('aria-selected', 'true');
    });

    it('stops once the visitor picks a driver, until they press play', async () => {
      onScreen();
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(<DriverExplorer />);

      await user.click(tab('Sleep & stress'));
      await user.unhover(tab('Sleep & stress'));
      act(() => jest.advanceTimersByTime(60_000));
      expect(tab('Sleep & stress')).toHaveAttribute('aria-selected', 'true');
      expect(screen.queryByTestId('driver-progress')).toBeNull();
      expect(screen.queryByTestId('driver-card-progress')).toBeNull();

      await user.click(screen.getByRole('button', { name: 'Play drivers' }));
      // Hover and focus hold it: move away first.
      await user.unhover(screen.getByRole('button', { name: 'Pause drivers' }));
      act(() => screen.getByRole('button', { name: 'Pause drivers' }).blur());
      act(() => jest.advanceTimersByTime(6000));
      expect(tab('Muscle & movement')).toHaveAttribute('aria-selected', 'true');
    });

    it('never starts for people who prefer reduced motion', () => {
      onScreen();
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: (query: string) => ({ matches: true, media: query }),
      });
      render(<DriverExplorer />);

      act(() => jest.advanceTimersByTime(60_000));
      expect(tab('Blood sugar & insulin')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('button', { name: 'Play drivers' })).toBeVisible();
    });
  });

  it('shows the driver whose tab, arrow or related chip is chosen', async () => {
    const user = userEvent.setup();
    render(<DriverExplorer />);

    await user.click(tab('Sleep & stress'));
    expect(screen.getByRole('heading', { level: 3, name: 'Sleep & stress' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Next driver' }));
    expect(screen.getByRole('heading', { level: 3, name: 'Muscle & movement' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Next driver' }));
    await user.click(screen.getByRole('button', { name: 'Next driver' }));
    expect(screen.getByRole('heading', { level: 3, name: 'Blood sugar & insulin' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Previous driver' }));
    expect(screen.getByRole('heading', { level: 3, name: 'Life stage & hormones' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Show Belly & visceral fat' }));
    expect(screen.getByRole('heading', { level: 3, name: 'Belly & visceral fat' })).toBeVisible();
    expect(panel()).toHaveFocus();
  });

  it('moves between tabs with the arrow keys, Home and End', async () => {
    const user = userEvent.setup();
    render(<DriverExplorer />);

    await user.click(tab('Blood sugar & insulin'));
    await user.keyboard('{ArrowDown}');
    expect(tab('Belly & visceral fat')).toHaveFocus();
    expect(tab('Belly & visceral fat')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    expect(tab('Hunger & cravings')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(tab('Belly & visceral fat')).toHaveFocus();

    await user.keyboard('{End}');
    expect(tab('Life stage & hormones')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(tab('Blood sugar & insulin')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(tab('Life stage & hormones')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tab('Blood sugar & insulin')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('a');
    expect(tab('Blood sugar & insulin')).toHaveFocus();
  });
});
