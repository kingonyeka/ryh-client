import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { ApiFile } from '@/lib/api-client';
import { saveFile } from '@/lib/save-file';
import { renderWithClient } from '@/test/render';

import { useReportFile } from './useReportFile';

jest.mock('@/lib/save-file', () => ({ saveFile: jest.fn() }));

const mockSave = jest.mocked(saveFile);
const PDF = { blob: new Blob(['%PDF'], { type: 'application/pdf' }), filename: 'Reclaim-1.pdf' };

function Buttons({ getFile }: { getFile: () => Promise<ApiFile> }) {
  const { download, share } = useReportFile({ getFile, fallbackName: 'fallback.pdf' });
  return (
    <>
      <button onClick={() => download.mutate()}>Download</button>
      <button onClick={() => share.mutate()}>Share</button>
    </>
  );
}

function setUp(getFile: () => Promise<ApiFile>, share?: jest.Mock) {
  const user = userEvent.setup();
  Object.defineProperty(navigator, 'canShare', {
    configurable: true,
    value: share && (() => true),
  });
  Object.defineProperty(navigator, 'share', { configurable: true, value: share });
  renderWithClient(<Buttons getFile={getFile} />);
  return (name: string) => user.click(screen.getByRole('button', { name }));
}

const named = (name: string) => Object.assign(new Error(name), { name });

describe('useReportFile', () => {
  beforeEach(() => jest.clearAllMocks());

  it("saves the PDF under the API's name, or the fallback", async () => {
    const getFile = jest.fn().mockResolvedValueOnce(PDF).mockResolvedValue({ blob: PDF.blob });
    const press = setUp(getFile);

    await press('Download');
    await waitFor(() =>
      expect(mockSave).toHaveBeenLastCalledWith(expect.any(File), 'Reclaim-1.pdf'),
    );
    await press('Download');
    await waitFor(() =>
      expect(mockSave).toHaveBeenLastCalledWith(expect.any(File), 'fallback.pdf'),
    );
  });

  it('says so when the file could not be fetched', async () => {
    const press = setUp(() => Promise.reject(new Error('offline')));

    await press('Download');
    expect(await screen.findByText("Your report didn't download")).toBeInTheDocument();
    await press('Share');
    expect(await screen.findByText("Your report wasn't shared")).toBeInTheDocument();
  });

  it('opens the share sheet with the PDF, and is quiet if they close it', async () => {
    const share = jest.fn().mockResolvedValueOnce(undefined).mockRejectedValue(named('AbortError'));
    const press = setUp(async () => PDF, share);

    await press('Share');
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const { files } = share.mock.calls[0][0] as { files: File[] };
    expect(files[0]?.name).toBe('Reclaim-1.pdf');

    await press('Share');
    await waitFor(() => expect(share).toHaveBeenCalledTimes(2));
    expect(screen.queryByText("Your report wasn't shared")).not.toBeInTheDocument();
    expect(mockSave).not.toHaveBeenCalled();
  });

  it('keeps the file for a second tap when fetching it took too long to share', async () => {
    const share = jest
      .fn()
      .mockRejectedValueOnce(named('NotAllowedError'))
      .mockResolvedValue(undefined);
    const getFile = jest.fn().mockResolvedValue(PDF);
    const press = setUp(getFile, share);

    await press('Share');
    expect(await screen.findByText('Tap Share again to send it.')).toBeInTheDocument();
    await press('Share');
    await waitFor(() => expect(share).toHaveBeenCalledTimes(2));
    expect(getFile).toHaveBeenCalledTimes(1);
  });

  it('saves it where files cannot be shared', async () => {
    const press = setUp(async () => PDF);

    await press('Share');
    expect(await screen.findByText('Report saved to your device')).toBeInTheDocument();
    expect(mockSave).toHaveBeenCalledWith(expect.any(File), 'Reclaim-1.pdf');
  });
});
