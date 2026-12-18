import type { Enrolment } from '@/features/enrollment';

import { TAB_GRID } from '../shared/TabLayout';
import { ReplaysCard, WeekResources, YourCohort } from './OverviewSide';
import { ThisWeekClass } from './ThisWeekClass';
import { WeekByWeek } from './WeekByWeek';

/** The class to show on top: this week's, or before the start the welcome call. */
function topClass({ thisWeek, welcomeCall, progress }: Enrolment) {
  if (thisWeek?.session) return thisWeek.session;
  return !progress.started && welcomeCall?.state !== 'ended' ? welcomeCall : null;
}

/** The Overview tab (MT·02): this week's class, week by week, the cohort, replays and files. */
export function OverviewTab({ enrolment }: { enrolment: Enrolment }) {
  const session = topClass(enrolment);
  const resources = enrolment.thisWeek?.resources ?? [];

  return (
    <div className={TAB_GRID}>
      <div className="flex min-w-0 flex-col gap-6">
        {session && <ThisWeekClass session={session} />}
        <WeekByWeek enrolment={enrolment} />
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <YourCohort enrolment={enrolment} />
        {enrolment.replays.length > 0 && <ReplaysCard replays={enrolment.replays} />}
        {enrolment.thisWeek && resources.length > 0 && (
          <WeekResources week={enrolment.thisWeek.week} files={resources} />
        )}
      </div>
    </div>
  );
}
