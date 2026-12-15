import { dayPhrase, formatClock, formatDay, greeting, isEvening } from '@/lib/dates';
import { isPaused, nextBooking, type HomeData, type HomeView } from './home-state';

const LIVE_TASK = 'live';

function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

/** The program in a few words, for the end of a sentence: "Week 6 of your program is open". */
function programLine({ enrolment }: HomeData) {
  if (!enrolment?.progress.started || isPaused(enrolment)) return undefined;
  return `Week ${enrolment.progress.week} of your program is open`;
}

function courseSubtitle(data: HomeData) {
  const { enrolment, courses } = data;
  if (enrolment && isPaused(enrolment)) return 'Your place in the program is on hold.';
  if (enrolment && !enrolment.progress.started) {
    return `The ${enrolment.program.title} starts on ${formatDay(`${enrolment.cohort.startsOn}T00:00:00Z`, 'UTC')}.`;
  }
  if (enrolment) {
    const { week } = enrolment.progress;
    const lessons = enrolment.weeks.find((item) => item.week === week)?.lessons ?? [];
    const left = lessons.filter((lesson) => !lesson.watched).length;
    return left > 0
      ? `Week ${week} is open. ${plural(left, 'lesson')} left this week.`
      : `Week ${week} is open.`;
  }
  return courses?.continue
    ? `${courses.continue.lesson.title} is next in your course.`
    : 'Your course is waiting for you.';
}

/** The line under the greeting: what matters now, in the order the page shows it. */
export function homeSubtitle(view: HomeView, data: HomeData, now: Date) {
  switch (view.kind) {
    case 'visit-soon': {
      const program = programLine(data);
      return `Dr. Dieter's waiting room is open.${program ? ` ${program}, too.` : ''}`;
    }
    case 'live-class': {
      const when = isEvening(new Date(view.session.startsAt)) ? 'tonight' : 'today';
      const booking = nextBooking(data, now);
      const visit = booking
        ? `, and your ${booking.visitType.shortName} is ${dayPhrase(booking.startsAt, now)}`
        : '';
      return `Live class ${when} at ${formatClock(view.session.startsAt)}${visit}.`;
    }
    case 'next-visit': {
      const when = dayPhrase(view.booking.startsAt, now);
      const program = programLine(data);
      return program
        ? `Your ${view.booking.visitType.shortName} is ${when}, and ${program}.`
        : `Your ${view.booking.visitType.shortName} is ${when}.`;
    }
    case 'program-complete':
      return `You finished the ${view.certificate.title}. Here's how to keep the momentum.`;
    case 'course':
      return courseSubtitle(data);
    case 'returning':
      return "Nothing booked right now. Here's what you can do next.";
    case 'new':
      return "Your account is ready. Nothing booked yet, so here's the best place to start.";
  }
}

export function homeTitle(view: HomeView, firstName: string, now: Date) {
  if (view.kind === 'new') return `Welcome, ${firstName}`;
  if (view.kind === 'program-complete') return `You did it, ${firstName}`;
  return `${greeting(now)}, ${firstName}`;
}

/** "Tonight · 7:00 PM ET", "Due Sun 31 Jan", "Closes Fri 29 Jan" or the API's own detail. */
export function taskDetail(
  task: { kind: string; detail?: string | null; at?: string | null },
  now: Date,
) {
  if (!task.at) return task.detail ?? '';
  if (task.kind === LIVE_TASK) {
    const phrase = dayPhrase(task.at, now).replace(/^on /, '');
    const day = phrase === 'today' && isEvening(new Date(task.at)) ? 'tonight' : phrase;
    return `${day.charAt(0).toUpperCase()}${day.slice(1)} · ${formatClock(task.at)}`;
  }
  return `${task.kind === 'quiz' ? 'Closes' : 'Due'} ${formatDay(task.at)}`;
}
