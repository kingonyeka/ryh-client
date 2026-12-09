import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import {
  BUILT_QUESTIONS,
  QUESTION_SLUGS,
  QUESTION_TITLES,
  QuestionScreen,
  QuestionSkeleton,
  builtQuestionFromSlug,
} from '@/features/assessment';

type QuestionPageProps = { params: Promise<{ question: string }> };

// Questions without a screen yet 404 until their slice is built.
export const dynamicParams = false;

export function generateStaticParams() {
  return BUILT_QUESTIONS.map((key) => ({ question: QUESTION_SLUGS[key] }));
}

export async function generateMetadata({ params }: QuestionPageProps): Promise<Metadata> {
  const key = builtQuestionFromSlug((await params).question);
  return key ? { title: QUESTION_TITLES[key] } : {};
}

export default async function QuestionPage({ params }: QuestionPageProps) {
  const key = builtQuestionFromSlug((await params).question);
  if (!key) notFound();

  return (
    // The question reads ?return=review, which is only known in the browser.
    <Suspense fallback={<QuestionSkeleton />}>
      <QuestionScreen questionKey={key} />
    </Suspense>
  );
}
