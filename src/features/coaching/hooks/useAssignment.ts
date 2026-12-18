'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getAssignment,
  removeAssignmentFile,
  saveAssignment,
  submitAssignment,
  uploadAssignmentFile,
  type AssignmentDetail,
} from '@/features/enrollment';

const enrolmentKey = (id: string) => ['coaching', 'enrolment', id] as const;
const assignmentKey = (id: string, week: number) =>
  [...enrolmentKey(id), 'assignment', week] as const;

/** One week's assignment (MT·08 / MT·09); waits until there's an enrolment. */
export function useAssignment(enrolmentId: string | undefined, week: number) {
  return useQuery({
    queryKey: assignmentKey(enrolmentId ?? '', week),
    queryFn: () => getAssignment(enrolmentId ?? '', week),
    enabled: Boolean(enrolmentId),
  });
}

/** Saving, files and submitting: each answer replaces the page, and the tabs catch up. */
export function useAssignmentChanges(enrolmentId: string, week: number) {
  const queryClient = useQueryClient();
  const key = assignmentKey(enrolmentId, week);
  const replace = (detail: AssignmentDetail) => queryClient.setQueryData(key, detail);
  const refresh = () => queryClient.invalidateQueries({ queryKey: key });

  const save = useMutation({
    mutationFn: (answers: Record<string, string>) => saveAssignment(enrolmentId, week, answers),
    onSuccess: replace,
  });
  const upload = useMutation({
    mutationFn: ({ file, idempotencyKey }: { file: File; idempotencyKey: string }) =>
      uploadAssignmentFile(enrolmentId, week, file, idempotencyKey),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (fileId: string) => removeAssignmentFile(enrolmentId, week, fileId),
    onSuccess: refresh,
  });
  const submit = useMutation({
    mutationFn: () => submitAssignment(enrolmentId, week),
    onSuccess: (detail) => {
      replace(detail);
      // The Assignments tab, the Overview and Home's to-do list.
      return queryClient.invalidateQueries({
        queryKey: enrolmentKey(enrolmentId),
        predicate: (query) => query.queryKey[3] !== 'assignment',
      });
    },
  });
  return { save, upload, remove, submit };
}
