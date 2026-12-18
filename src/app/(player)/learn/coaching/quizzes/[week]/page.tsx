import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ATTEMPT_PARAM, QuizScreen, weekOf } from '@/features/coaching';

export const metadata: Metadata = { title: 'Quiz' };

type QuizPageProps = {
  params: Promise<{ week: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// MT·10 → MT·11. `?attempt=` opens a finished attempt's results ("Review answers", MT·14).
export default async function QuizPage({ params, searchParams }: QuizPageProps) {
  const week = weekOf((await params).week);
  if (week === undefined) notFound();
  const attempt = (await searchParams)[ATTEMPT_PARAM];
  return <QuizScreen week={week} attemptId={typeof attempt === 'string' ? attempt : undefined} />;
}
