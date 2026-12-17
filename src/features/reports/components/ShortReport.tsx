import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  CalendarIcon,
  MessageIcon,
  PhoneIcon,
  SearchIcon,
  ShieldIcon,
  StethoscopeIcon,
  TargetIcon,
} from '@/components/ui/icons';
import { formatDay } from '@/lib/dates';

import type { ReportFile } from '../hooks/useReportFile';
import { documentHref, reportHref } from '../links';
import { nextStepText, type NextStep } from '../next-step';
import type { Report } from '../schemas';
import { MoreMenu } from './MoreMenu';
import { ReportAccordion, type AccordionSection } from './ReportAccordion';
import { BackToReports } from './ReportBar';
import { DoctorPhoto, Findings, PlanRows, Prose, Steps } from './ReportParts';

const counted = (count: number, one: string, many: string) =>
  count === 1 ? `1 ${one}` : `${count} ${many}`;

/** Only the parts Dr. Dieter filled in. */
function sectionsOf({ content, clinician }: Report, step: NextStep | undefined) {
  const { whatWeFound, plan, nextSteps, followUp } = content;
  const sections: AccordionSection[] = [];
  if (plan.length > 0) {
    sections.push({
      id: 'plan',
      icon: StethoscopeIcon,
      tile: 'bg-navy-100',
      title: 'Your plan',
      detail: counted(plan.length, 'recommendation', 'recommendations'),
      content: <PlanRows plan={plan} />,
    });
  }
  if (whatWeFound.length > 0) {
    sections.push({
      id: 'found',
      icon: SearchIcon,
      tile: 'bg-navy-100',
      title: 'What we found',
      detail: counted(whatWeFound.length, 'thing from your call', 'things from your call'),
      content: <Findings findings={whatWeFound} />,
    });
  }
  if (nextSteps.length > 0) {
    sections.push({
      id: 'steps',
      icon: CalendarIcon,
      tile: 'bg-navy-100',
      title: 'Your next steps',
      detail: counted(nextSteps.length, 'small step to start with', 'small steps to start with'),
      content: <Steps steps={nextSteps} />,
    });
  }
  if (followUp) {
    sections.push({
      id: 'follow-up',
      icon: PhoneIcon,
      tile: 'bg-navy-100',
      title: 'Follow-up',
      detail: `When to check in with ${clinician}`,
      content: <Prose text={followUp} />,
    });
  }
  if (step) {
    sections.push({
      id: 'next',
      icon: TargetIcon,
      tile: 'bg-orange-100',
      title: step.offer,
      detail: `Recommended by ${clinician}`,
      content: (
        <div className="flex flex-col items-start gap-4">
          <Prose text={nextStepText(step)} />
          <ButtonLink href={step.href} size="sm">
            {step.action}
          </ButtonLink>
        </div>
      ),
    });
  }
  return sections;
}

type ShortReportProps = {
  report: Report;
  step?: NextStep;
  file: ReportFile;
  onAsk: () => void;
};

/** P2·32: a consultation's report on its own (follow-ups, and visits with no assessment). */
export function ShortReport({ report, step, file, onAsk }: ShortReportProps) {
  const { id, clinician, visitName, visitDate, publishedAt, content } = report;
  const sections = sectionsOf(report, step);

  return (
    <div className="mx-auto max-w-220">
      <BackToReports />
      <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-md bg-success-subtle px-3 py-1.5 text-body-compact font-medium text-success-strong">
            <ShieldIcon className="size-4" />
            Reviewed &amp; approved by {clinician}
          </p>
          <h1 className="mt-3 text-h2 text-heading md:text-h1">Your consultation report</h1>
          <p className="mt-1 text-body-compact text-muted">
            {visitName} · {formatDay(visitDate)}
          </p>
        </div>
        <div className="grid shrink-0 gap-3 whitespace-nowrap md:flex">
          <MoreMenu file={file} documentHref={documentHref(reportHref(id))} />
          <Button size="md" className="gap-2 px-6" leadingIcon={<MessageIcon />} onClick={onAsk}>
            Ask a question
          </Button>
        </div>
      </div>

      <section aria-labelledby="in-short" className="mt-6 rounded-lg bg-orange-100 p-5 md:p-8">
        <h2 id="in-short" className="text-caption font-bold tracking-wide text-orange-800">
          In short
        </h2>
        <p className="mt-4 max-w-160 text-body-lg font-medium whitespace-pre-line text-heading md:text-subheading md:font-medium">
          {content.summary}
        </p>
        <div className="mt-4 flex items-center gap-3">
          <DoctorPhoto className="size-9" />
          <div>
            <p className="text-label font-semibold text-heading">{clinician}</p>
            <p className="text-caption text-muted">
              Lead Physician · signed {formatDay(publishedAt)}
            </p>
          </div>
        </div>
      </section>
      {sections.length > 0 && <ReportAccordion sections={sections} />}
    </div>
  );
}
