import type { LatestAssessment } from '@/features/assessment';
import { formatDate } from '@/lib/dates';

import type { Report } from './schemas';

// What a question to the care team is about, and examples to start from (RP·03, RP·05).

export function questionAboutReport(report: Report, assessment?: LatestAssessment) {
  const bmi = assessment?.profile.measurements?.bmi;
  return {
    about: `${report.visitName} report, ${formatDate(report.visitDate)}`,
    suggestions: [
      ...(bmi ? [`What does BMI ${bmi} mean?`] : []),
      ...(report.content.plan.length > 0 ? ['Which step should I start with?'] : []),
    ],
  };
}

export function questionAboutAssessment({ assessment, profile }: LatestAssessment) {
  const date = assessment.submittedAt ? `, ${formatDate(assessment.submittedAt)}` : '';
  return {
    about: `Health assessment summary${date}`,
    suggestions: [`What does a score of ${profile.score} mean?`, 'Which option suits me?'],
  };
}
