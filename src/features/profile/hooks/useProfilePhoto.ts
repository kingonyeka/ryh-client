'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';

import { removePhoto, undoPhoto, uploadPhoto } from '../api';
import { cropPhoto, type PhotoCrop } from '../crop-photo';

// Each call returns the whole account; caching it updates every avatar on the page.
function useSaveAccount() {
  const queryClient = useQueryClient();
  return (account: Account) => queryClient.setQueryData(ACCOUNT_QUERY_KEY, account);
}

type PhotoUpload = { file: File; crop: PhotoCrop };

/** Crops the chosen file to a square JPEG in the browser, then uploads it. */
export function useUploadPhoto() {
  const saveAccount = useSaveAccount();
  return useMutation({
    mutationFn: async ({ file, crop }: PhotoUpload) => uploadPhoto(await cropPhoto(file, crop)),
    onSuccess: saveAccount,
  });
}

export function useRemovePhoto() {
  const saveAccount = useSaveAccount();
  return useMutation({ mutationFn: removePhoto, onSuccess: saveAccount });
}

export function useUndoPhoto() {
  const queryClient = useQueryClient();
  const saveAccount = useSaveAccount();
  return useMutation({
    mutationFn: undoPhoto,
    onSuccess: saveAccount,
    // Nothing to show for a failed undo: reload so the avatar shows whatever is true.
    onError: () => queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY }),
  });
}
