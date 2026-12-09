export const QUESTIONS_QUERY_KEY = ['assessment-questions'] as const;

export function assessmentQueryKey(id: string) {
  return ['assessment', id] as const;
}

export function profileQueryKey(id: string) {
  return ['assessment-profile', id] as const;
}
