import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getAssessment, getQuestions, saveAnswer } from '../api';
import { TEST_ASSESSMENT_ID, TEST_QUESTIONS, makeAssessment, makeSavedAnswer } from '../test-data';

import { QuestionScreen } from './QuestionScreen';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({
  getQuestions: jest.fn(),
  getAssessment: jest.fn(),
  saveAnswer: jest.fn(),
}));

const mockSave = jest.mocked(saveAnswer);
// The save waits for a pause in typing.
const AFTER_PAUSE = { timeout: 2000 };

const continueButton = () => screen.getByRole('button', { name: /Continue/ });

async function renderBody() {
  renderWithClient(<QuestionScreen questionKey="body" />);
  await screen.findByRole('heading', {
    level: 1,
    name: 'How tall are you, and what do you weigh today?',
  });
}

describe('BodyQuestion', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clearGuestSession();
    setGuestSession({ assessmentId: TEST_ASSESSMENT_ID, assessmentToken: 'guest-token' });
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getQuestions).mockResolvedValue(TEST_QUESTIONS);
    jest.mocked(getAssessment).mockResolvedValue(makeAssessment());
    mockSave.mockImplementation((_, key, value) => Promise.resolve(makeSavedAnswer(key, value)));
  });

  it('starts in feet and pounds, with Continue off until everything is filled in', async () => {
    await renderBody();

    expect(screen.getByText('Question 2 of 6 · About 90 sec left')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'ft · lb' })).toBeChecked();
    expect(screen.getByRole('group', { name: 'Height' })).toBeInTheDocument();
    expect(screen.getByLabelText('Feet')).toHaveAccessibleDescription('ft');
    expect(screen.getByLabelText('Weight')).toHaveAccessibleDescription('lb');
    expect(screen.getByLabelText('Date of birth')).toHaveAccessibleDescription(
      'You need to be 18 or over.',
    );
    expect(screen.queryByText(/Your BMI is/)).not.toBeInTheDocument();
    expect(continueButton()).toBeDisabled();
  });

  it('shows the BMI as they type and saves metric values, with the units typed', async () => {
    const user = userEvent.setup();
    await renderBody();

    await user.type(screen.getByLabelText('Feet'), '5');
    await user.type(screen.getByLabelText('Inches'), '7');
    await user.type(screen.getByLabelText('Weight'), '231');
    expect(screen.getByText('Your BMI is 36.2')).toBeInTheDocument();
    expect(mockSave).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Date of birth'), '1984-03-14');

    await waitFor(() => expect(mockSave).toHaveBeenCalledTimes(1), AFTER_PAUSE);
    expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'body', {
      heightCm: 170.2,
      weightKg: 104.8,
      dateOfBirth: '1984-03-14',
      units: 'imperial',
    });
    expect(await screen.findByText('Saved')).toBeInTheDocument();

    await user.click(continueButton());
    expect(mockPush).toHaveBeenCalledWith('/assessment/tried-before');
  });

  it('says when the BMI is in the healthy range, not otherwise', async () => {
    const user = userEvent.setup();
    await renderBody();

    await user.type(screen.getByLabelText('Feet'), '5');
    await user.type(screen.getByLabelText('Inches'), '7');
    await user.type(screen.getByLabelText('Weight'), '150');
    expect(screen.getByText(/Your BMI is 23\.5/)).toHaveTextContent(
      'Your BMI is 23.5, in the healthy range',
    );

    await user.clear(screen.getByLabelText('Weight'));
    await user.type(screen.getByLabelText('Weight'), '231');
    expect(screen.getByText(/Your BMI is 36\.2/)).toHaveTextContent(/^Your BMI is 36\.2$/);
  });

  it('converts what was typed when switching to cm and kg, and saves at once', async () => {
    const user = userEvent.setup();
    jest.mocked(getAssessment).mockResolvedValue(
      makeAssessment({
        answers: [
          {
            questionKey: 'body',
            value: {
              heightCm: 170.2,
              weightKg: 104.8,
              dateOfBirth: '1984-03-14',
              units: 'imperial',
            },
            skipped: false,
          },
        ],
      }),
    );
    await renderBody();

    expect(screen.getByLabelText('Feet')).toHaveValue('5');
    expect(screen.getByLabelText('Inches')).toHaveValue('7');
    expect(screen.getByLabelText('Weight')).toHaveValue('231');
    expect(screen.getByText('Saved')).toBeInTheDocument();

    await user.click(screen.getByText('cm · kg'));

    expect(screen.getByLabelText('Height')).toHaveValue('170');
    expect(screen.getByLabelText('Weight')).toHaveValue('104.8');
    expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'body', {
      heightCm: 170,
      weightKg: 104.8,
      dateOfBirth: '1984-03-14',
      units: 'metric',
    });
  });

  it('explains what needs fixing once a field is left', async () => {
    const user = userEvent.setup();
    await renderBody();
    await user.click(screen.getByText('cm · kg'));

    await user.type(screen.getByLabelText('Height'), '90');
    expect(screen.queryByText(/Enter a height/)).not.toBeInTheDocument();
    await user.tab();

    expect(screen.getByLabelText('Height')).toHaveAccessibleDescription(
      'cm Enter a height between 100 and 250 cm',
    );

    await user.type(screen.getByLabelText('Date of birth'), '2020-01-01');
    await user.tab();
    expect(screen.getByText('You need to be 18 or over')).toBeInTheDocument();
    expect(continueButton()).toBeDisabled();
  });

  it('shows the API’s field errors under the fields', async () => {
    const user = userEvent.setup();
    mockSave.mockRejectedValue(
      new ApiError(400, {
        code: 'validation_failed',
        errors: [{ field: 'value.dateOfBirth', message: 'Not a real date' }],
      }),
    );
    await renderBody();
    await user.click(screen.getByText('cm · kg'));
    await user.type(screen.getByLabelText('Height'), '170');
    await user.type(screen.getByLabelText('Weight'), '105');
    await user.type(screen.getByLabelText('Date of birth'), '1984-03-14');

    expect(await screen.findByText('Not a real date', {}, AFTER_PAUSE)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent("That answer couldn't be saved");
  });

  it('explains BMI in a dialog', async () => {
    const user = userEvent.setup();
    await renderBody();
    await user.click(screen.getByText('cm · kg'));
    await user.type(screen.getByLabelText('Height'), '170');
    await user.type(screen.getByLabelText('Weight'), '105');

    expect(screen.getByText('Your BMI is 36.3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: "What's BMI?" }));

    const dialog = screen.getByRole('dialog', { name: "What's BMI?" });
    expect(within(dialog).getByText(/screening number, not a diagnosis/)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
