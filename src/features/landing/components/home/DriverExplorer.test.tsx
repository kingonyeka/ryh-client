import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DRIVER_INTERVAL_MS } from '../../content/drivers';

import { DriverExplorer } from './DriverExplorer';

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <DriverExplorer />
      <button type="button">Elsewhere</button>
    </>,
  );
  return user;
}

function panel() {
  return screen.getByRole('tabpanel');
}

function tab(name: string) {
  return screen.getByRole('tab', { name: new RegExp(name) });
}

describe('DriverExplorer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('opens on the first driver, with everything the panel shows', () => {
    setup();

    expect(screen.getAllByRole('tab')).toHaveLength(6);
    expect(tab('Blood sugar & insulin')).toHaveAttribute('aria-selected', 'true');
    expect(panel()).toHaveAccessibleName(/Blood sugar & insulin/);
    const content = within(panel());
    expect(content.getByRole('heading', { level: 3, name: 'Blood sugar & insulin' })).toBeVisible();
    expect(content.getByText('Driver 01 of 06')).toBeVisible();
    expect(content.getByRole('img', { name: /checking her blood sugar/ })).toBeVisible();
    expect(content.getByText('Tired or foggy after lunch')).toBeVisible();
    expect(content.getByText('Protein first at each meal')).toBeVisible();
    expect(
      content.getByRole('button', { name: 'Check if this is you (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows the driver whose tab, pager box or related chip is chosen', async () => {
    const user = setup();

    await user.click(tab('Sleep & stress'));
    expect(screen.getByRole('heading', { level: 3, name: 'Sleep & stress' })).toBeVisible();

    await user.click(
      screen.getByRole('button', { name: 'Show driver 6 of 6: Life stage & hormones' }),
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Life stage & hormones' })).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Show driver 6 of 6: Life stage & hormones' }),
    ).toHaveAttribute('aria-current', 'true');

    await user.click(screen.getByRole('button', { name: 'Show Belly & visceral fat' }));
    expect(screen.getByRole('heading', { level: 3, name: 'Belly & visceral fat' })).toBeVisible();
    expect(panel()).toHaveFocus();
  });

  it('moves between tabs with the arrow keys, Home and End', async () => {
    const user = setup();

    await user.click(tab('Blood sugar & insulin'));
    await user.keyboard('{ArrowDown}');
    expect(tab('Belly & visceral fat')).toHaveFocus();
    expect(tab('Belly & visceral fat')).toHaveAttribute('aria-selected', 'true');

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

  it('moves on by itself and stops with the pause button', async () => {
    const user = setup();

    act(() => {
      jest.advanceTimersByTime(DRIVER_INTERVAL_MS);
    });
    expect(tab('Belly & visceral fat')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Driver 2 of 6: Belly & visceral fat')).toHaveAttribute(
      'aria-live',
      'off',
    );

    await user.click(screen.getByRole('button', { name: 'Pause drivers' }));
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    act(() => {
      jest.advanceTimersByTime(DRIVER_INTERVAL_MS * 2);
    });
    expect(tab('Belly & visceral fat')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Driver 2 of 6: Belly & visceral fat')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    expect(screen.getByRole('button', { name: 'Play drivers' })).toBeVisible();
  });
});
