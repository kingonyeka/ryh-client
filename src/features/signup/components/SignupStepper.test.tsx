import { render, screen } from '@testing-library/react';
import { useSelectedLayoutSegment } from 'next/navigation';

import { SignupStepper } from './SignupStepper';

jest.mock('next/navigation', () => ({ useSelectedLayoutSegment: jest.fn() }));

const mockSegment = jest.mocked(useSelectedLayoutSegment);

function currentStep() {
  render(
    <>
      <p id="steps-label">A simple start to better health</p>
      <SignupStepper labelledBy="steps-label" />
    </>,
  );
  return screen
    .getAllByRole('listitem')
    .find((item) => item.getAttribute('aria-current') === 'step');
}

describe('SignupStepper', () => {
  it('names the list from the visible label', () => {
    mockSegment.mockReturnValue(null);
    currentStep();

    expect(screen.getByRole('list', { name: 'A simple start to better health' })).toBeVisible();
  });

  it.each([
    [null, 'Your details'],
    ['verify', "Verify it's you"],
    ['password', 'Create a password'],
    ['done', 'Create a password'],
    ['something-else', 'Your details'],
  ])('marks the right step as current on segment %p', (segment, expectedTitle) => {
    mockSegment.mockReturnValue(segment);

    const current = currentStep();

    expect(current).toHaveTextContent(expectedTitle);
    expect(
      screen.getAllByRole('listitem').filter((item) => item.hasAttribute('aria-current')),
    ).toHaveLength(1);
  });
});
