import { createEvent, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { removePhoto, undoPhoto, uploadPhoto } from '../api';
import { cropPhoto, loadImage, PhotoReadError } from '../crop-photo';
import { ChangePhoto } from './ChangePhoto';

jest.mock('../api', () => ({
  uploadPhoto: jest.fn(),
  removePhoto: jest.fn(),
  undoPhoto: jest.fn(),
}));
jest.mock('../crop-photo', () => ({
  ...jest.requireActual('../crop-photo'),
  cropPhoto: jest.fn(),
  loadImage: jest.fn(),
}));

const mockUploadPhoto = jest.mocked(uploadPhoto);
const mockRemovePhoto = jest.mocked(removePhoto);
const mockUndoPhoto = jest.mocked(undoPhoto);
const mockCropPhoto = jest.mocked(cropPhoto);
const mockLoadImage = jest.mocked(loadImage);

const PHOTO_URL = 'https://res.cloudinary.com/demo/avatars/jane.webp';
const WITH_PHOTO: Account = { ...TEST_ACCOUNT, avatarUrl: PHOTO_URL };
const CROPPED = new Blob(['cropped'], { type: 'image/jpeg' });

function photoFile(name = 'me.jpg', type = 'image/jpeg', size = 1024) {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function renderChangePhoto(account: Account = TEST_ACCOUNT) {
  return renderWithClient(<ChangePhoto account={account} />);
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Change photo' }));
  return screen.getByRole('dialog', { name: 'Update your profile photo' });
}

function saveButton() {
  return screen.getByRole('button', { name: 'Save photo' });
}

/** Picks a photo and waits for it to load in the cropper, which enables Save. */
async function choosePhoto(user: ReturnType<typeof userEvent.setup>, file = photoFile()) {
  await user.upload(screen.getByLabelText('Choose a photo'), file);
  await waitFor(() => expect(saveButton()).toBeEnabled());
}

describe('ChangePhoto', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockCropPhoto.mockResolvedValue(CROPPED);
    mockLoadImage.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    URL.createObjectURL = jest.fn(() => 'blob:http://localhost/preview');
    URL.revokeObjectURL = jest.fn();
  });

  it('opens the photo dialog with nothing to save yet, and no Remove without a photo', async () => {
    const user = userEvent.setup();
    renderChangePhoto();

    const dialog = await openDialog(user);

    expect(dialog).toHaveTextContent('Dr. Dieter and your care team will see this photo.');
    expect(dialog).toHaveTextContent('JPG, PNG or HEIC · up to 5 MB · square works best');
    expect(saveButton()).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Remove photo' })).not.toBeInTheDocument();
  });

  it('previews the chosen photo, crops and uploads it, then offers Undo', async () => {
    const user = userEvent.setup();
    const saved = { ...TEST_ACCOUNT, avatarUrl: PHOTO_URL };
    mockUploadPhoto.mockResolvedValue(saved);
    mockUndoPhoto.mockResolvedValue(TEST_ACCOUNT);
    const { queryClient } = renderChangePhoto();
    const dialog = await openDialog(user);
    const file = photoFile();

    await choosePhoto(user, file);
    expect(dialog.querySelector('img')).toHaveAttribute('src', 'blob:http://localhost/preview');
    fireEvent.change(screen.getByRole('slider', { name: 'Zoom' }), { target: { value: '2' } });
    await user.click(saveButton());

    expect(mockCropPhoto).toHaveBeenCalledWith(file, { zoom: 2, x: 0, y: 0 });
    expect(mockUploadPhoto.mock.calls[0]?.[0]).toBe(CROPPED);
    expect(await screen.findByText('Profile photo updated')).toBeVisible();
    expect(screen.getByText('Your care team will see it on your next visit.')).toBeVisible();
    expect(dialog).not.toHaveAttribute('open');
    expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toEqual(saved);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:http://localhost/preview');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toEqual(TEST_ACCOUNT));
  });

  it('accepts a photo dropped on the drop zone', async () => {
    const user = userEvent.setup();
    renderChangePhoto();
    await openDialog(user);
    const zone = screen
      .getByText('Drop a new photo here, or browse')
      .closest('div')!.parentElement!;

    const dragOver = createEvent.dragOver(zone);
    fireEvent(zone, dragOver);
    fireEvent.drop(zone, { dataTransfer: { files: [photoFile('me.heic', '')] } });

    expect(dragOver.defaultPrevented).toBe(true);
    await waitFor(() => expect(saveButton()).toBeEnabled());
  });

  it.each([
    [photoFile('notes.pdf', 'application/pdf'), 'Choose a JPG, PNG or HEIC photo.'],
    [photoFile('big.png', 'image/png', 6 * 1024 * 1024), 'Choose a photo under 5 MB.'],
  ])('refuses %p before uploading', async (file, message) => {
    const user = userEvent.setup({ applyAccept: false });
    renderChangePhoto();
    await openDialog(user);

    await user.upload(screen.getByLabelText('Choose a photo'), file);

    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(saveButton()).toBeDisabled();
  });

  it.each([
    [new PhotoReadError(), "We couldn't read that photoTry a JPG or PNG."],
    [new ApiError(413, { code: 'photo_too_large' }), 'Choose a photo under 5 MB.'],
    [new ApiError(415, { code: 'photo_unsupported' }), 'Choose a JPG, PNG or HEIC photo.'],
    [
      new ApiError(429, { code: 'rate_limited', retryAfterSeconds: 20 }),
      'Too many attemptsPlease wait 20 seconds and try again.',
    ],
    [new TypeError('Failed to fetch'), "We couldn't save your photo"],
  ])('explains a failed upload (%p) and stays open', async (error, message) => {
    const user = userEvent.setup();
    mockUploadPhoto.mockRejectedValue(error);
    renderChangePhoto();
    const dialog = await openDialog(user);

    await choosePhoto(user);
    await user.click(saveButton());

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(message);
    expect(dialog).toHaveAttribute('open');
  });

  it("explains a photo the browser can't read as soon as it's chosen", async () => {
    const user = userEvent.setup();
    mockLoadImage.mockRejectedValue(new PhotoReadError());
    renderChangePhoto(WITH_PHOTO);
    await openDialog(user);

    await user.upload(screen.getByLabelText('Choose a photo'), photoFile('me.heic', 'image/heic'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't read that photoTry a JPG or PNG.",
    );
    expect(screen.queryByRole('group', { name: 'Photo position' })).not.toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
  });

  it('removes the current photo and offers Undo', async () => {
    const user = userEvent.setup();
    mockRemovePhoto.mockResolvedValue(TEST_ACCOUNT);
    const { queryClient } = renderChangePhoto(WITH_PHOTO);
    await openDialog(user);

    await user.click(screen.getByRole('button', { name: 'Remove photo' }));

    expect(await screen.findByText('Profile photo removed')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeVisible();
    expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toEqual(TEST_ACCOUNT);
  });

  it('explains a failed removal', async () => {
    const user = userEvent.setup();
    mockRemovePhoto.mockRejectedValue(new TypeError('Failed to fetch'));
    renderChangePhoto(WITH_PHOTO);
    await openDialog(user);

    await user.click(screen.getByRole('button', { name: 'Remove photo' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't remove your photo");
  });

  it('reloads the account when Undo fails', async () => {
    const user = userEvent.setup();
    mockRemovePhoto.mockResolvedValue(TEST_ACCOUNT);
    mockUndoPhoto.mockRejectedValue(new ApiError(400, { code: 'nothing_to_undo' }));
    const { queryClient } = renderChangePhoto(WITH_PHOTO);
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    await openDialog(user);
    await user.click(screen.getByRole('button', { name: 'Remove photo' }));

    await user.click(await screen.findByRole('button', { name: 'Undo' }));

    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ACCOUNT_QUERY_KEY }));
  });

  it('closes without saving on Cancel or the close button', async () => {
    const user = userEvent.setup();
    renderChangePhoto();

    let dialog = await openDialog(user);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(dialog).not.toHaveAttribute('open');

    dialog = await openDialog(user);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialog).not.toHaveAttribute('open');
    expect(mockUploadPhoto).not.toHaveBeenCalled();
  });
});
