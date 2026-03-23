import { differenceInCalendarDays, format, isValid, startOfDay } from 'date-fns';

export type ExamCountdownResult =
  | { kind: 'future'; daysLeft: number; examDateLabel: string }
  | { kind: 'today'; examDateLabel: string }
  | { kind: 'past'; daysAgo: number; examDateLabel: string }
  | { kind: 'missing' }
  | { kind: 'invalid' };

/** Calendar date from YYYY-MM-DD in the user's local timezone (avoids UTC shift from parseISO). */
function parseLocalDateOnly(ymd: string): Date | null {
  const parts = ymd.slice(0, 10).split('-').map((x) => Number(x));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = parts;
  const dt = new Date(y!, m! - 1, d!);
  if (!isValid(dt) || dt.getFullYear() !== y || dt.getMonth() !== m! - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

export function getExamCountdown(
  targetDateStr: string | null | undefined,
  now = new Date()
): ExamCountdownResult {
  if (targetDateStr == null || String(targetDateStr).trim() === '') {
    return { kind: 'missing' };
  }

  const parsed = parseLocalDateOnly(String(targetDateStr));
  if (!parsed) {
    return { kind: 'invalid' };
  }

  const examDay = startOfDay(parsed);
  const todayStart = startOfDay(now);
  const diff = differenceInCalendarDays(examDay, todayStart);
  const examDateLabel = format(examDay, 'MMM d, yyyy');

  if (diff > 0) {
    return { kind: 'future', daysLeft: diff, examDateLabel };
  }
  if (diff === 0) {
    return { kind: 'today', examDateLabel };
  }
  return { kind: 'past', daysAgo: Math.abs(diff), examDateLabel };
}

export function formatExamCountdownSubtitle(result: ExamCountdownResult): string {
  switch (result.kind) {
    case 'future': {
      const u = result.daysLeft === 1 ? 'day' : 'days';
      return `${result.daysLeft} ${u} left · ${result.examDateLabel}`;
    }
    case 'today':
      return `Exam day · ${result.examDateLabel}`;
    case 'past': {
      const u = result.daysAgo === 1 ? 'day' : 'days';
      return `Date passed · ${result.daysAgo} ${u} ago (${result.examDateLabel})`;
    }
    case 'missing':
      return 'Set target date in your profile (exam date) to see countdown.';
    case 'invalid':
      return 'Could not read exam date — check profile target date.';
    default:
      return '';
  }
}
