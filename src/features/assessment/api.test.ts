import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { api, apiBlob, ApiError } from '@/lib/api-client';

import {
  createAssessment,
  downloadProfilePdf,
  emailProfile,
  getAssessment,
  getLatestAssessment,
  getProfile,
  getQuestions,
  saveAnswer,
  submitAssessment,
} from './api';
import { TEST_QUESTIONS, makeAssessment, makeProfile, makeSavedAnswer } from './test-data';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
  apiBlob: jest.fn(),
}));

const mockApi = jest.mocked(api);

describe('assessment api', () => {
  beforeEach(() => {
    mockApi.mockReset();
    clearGuestSession();
  });

  it('loads the questions', async () => {
    mockApi.mockResolvedValue(TEST_QUESTIONS);

    await expect(getQuestions()).resolves.toEqual(TEST_QUESTIONS);
    expect(mockApi).toHaveBeenCalledWith('/assessment/questions', { auth: false });
  });

  it("reads the member's latest profile, or null when they have none", async () => {
    const latest = { assessment: { id: 'asm-1', submittedAt: null }, profile: makeProfile() };
    mockApi.mockResolvedValueOnce(latest);
    await expect(getLatestAssessment()).resolves.toEqual(latest);
    expect(mockApi).toHaveBeenCalledWith('/assessments/latest');

    mockApi.mockRejectedValueOnce(new ApiError(404, { title: 'Not found', status: 404 }));
    await expect(getLatestAssessment()).resolves.toBeNull();

    mockApi.mockRejectedValueOnce(new ApiError(500, { title: 'Server error', status: 500 }));
    await expect(getLatestAssessment()).rejects.toThrow('Server error');
  });

  it('rejects a question list of the wrong shape', async () => {
    mockApi.mockResolvedValue({ questions: 'nope' });

    await expect(getQuestions()).rejects.toThrow();
  });

  it('starts an assessment with POST /assessments', async () => {
    const started = { assessment: makeAssessment(), guestToken: 'guest-token' };
    mockApi.mockResolvedValue(started);

    await expect(createAssessment()).resolves.toEqual(started);
    expect(mockApi).toHaveBeenCalledWith('/assessments', { method: 'POST' });
  });

  it('sends the guest token when this tab has one', async () => {
    setGuestSession({ assessmentToken: 'guest-token' });
    mockApi.mockResolvedValue(makeAssessment());

    await getAssessment('asm-1');

    expect(mockApi).toHaveBeenCalledWith('/assessments/asm-1', {
      headers: { 'X-Assessment-Token': 'guest-token' },
    });
  });

  it('sends no guest token for members', async () => {
    mockApi.mockResolvedValue(makeAssessment());

    await getAssessment('asm-1');

    expect(mockApi).toHaveBeenCalledWith('/assessments/asm-1', { headers: {} });
  });

  it('saves an answer with PUT, escaping the path', async () => {
    setGuestSession({ assessmentToken: 'guest-token' });
    const saved = makeSavedAnswer('main_goal', 'lose_weight');
    mockApi.mockResolvedValue(saved);

    await expect(saveAnswer('asm/1', 'main_goal', 'lose_weight')).resolves.toEqual(saved);
    expect(mockApi).toHaveBeenCalledWith('/assessments/asm%2F1/answers/main_goal', {
      method: 'PUT',
      body: { value: 'lose_weight' },
      headers: { 'X-Assessment-Token': 'guest-token' },
    });
  });

  it('reads the profile, with the guest token', async () => {
    setGuestSession({ assessmentToken: 'guest-token' });
    mockApi.mockResolvedValue(makeProfile());

    await expect(getProfile('asm-1')).resolves.toEqual(makeProfile());
    expect(mockApi).toHaveBeenCalledWith('/assessments/asm-1/profile', {
      headers: { 'X-Assessment-Token': 'guest-token' },
    });
  });

  it('submits the answers with POST, getting the profile back', async () => {
    mockApi.mockResolvedValue(makeProfile({ score: 25 }));

    await expect(submitAssessment('asm-1')).resolves.toMatchObject({ score: 25 });
    expect(mockApi).toHaveBeenCalledWith('/assessments/asm-1/submit', {
      method: 'POST',
      headers: {},
    });
  });

  it('emails the profile: guests say where, members send nothing', async () => {
    setGuestSession({ assessmentToken: 'guest-token' });
    mockApi.mockResolvedValue({ sentTo: 'test@example.com' });

    await emailProfile('asm-1', { email: 'test@example.com' });
    expect(mockApi).toHaveBeenLastCalledWith('/assessments/asm-1/profile/email', {
      method: 'POST',
      body: { email: 'test@example.com' },
      headers: { 'X-Assessment-Token': 'guest-token' },
    });

    await emailProfile('asm-1');
    expect(mockApi).toHaveBeenLastCalledWith(
      '/assessments/asm-1/profile/email',
      expect.objectContaining({ body: {} }),
    );
  });

  it('downloads the PDF as a file', async () => {
    const file = { blob: new Blob(['%PDF']), filename: 'profile.pdf' };
    jest.mocked(apiBlob).mockResolvedValue(file);

    await expect(downloadProfilePdf('asm-1')).resolves.toBe(file);
    expect(apiBlob).toHaveBeenCalledWith('/assessments/asm-1/profile/pdf', { headers: {} });
  });
});
