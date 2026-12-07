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
    expect(screen.getByText('Driver 01 of 06')).toBeVisible();
    expect(screen.getByRole('img', { name: /checking her blood sugar/ })).toBeVisible();
    const content = within(panel());
    expect(content.getByRole('heading', { level: 3, name: 'Blood sugar & insulin' })).toBeVisible();
    expect(content.getByRole('heading', { level: 4, name: 'You might notice' })).toBeVisible();
    expect(content.getByText('Tired or foggy after lunch')).toBeVisible();
    expect(content.getByText('Protein first at each meal')).toBeVisible();
    expect(
      content.getByRole('button', { name: 'Check if this is you (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('stays on the chosen driver: the redrawn design has no pager, so it never moves by itself', () => {
    jest.useFakeTimers();
    render(<DriverExplorer />);

    act(() => jest.advanceTimersByTime(60_000));
    expect(tab('Blood sugar & insulin')).toHaveAttribute('aria-selected', 'true');
    jest.useRealTimers();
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
