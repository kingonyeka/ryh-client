export const QUESTIONS_QUERY_KEY = ['assessment-questions'] as const;

export function assessmentQueryKey(id: string) {
  return ['assessment', id] as const;
}
