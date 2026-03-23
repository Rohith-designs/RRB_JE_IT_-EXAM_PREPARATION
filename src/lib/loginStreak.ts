import { format, startOfDay, subDays } from 'date-fns';

function localTodayString(): string {
  return format(startOfDay(new Date()), 'yyyy-MM-dd');
}

function localYesterdayString(): string {
  return format(subDays(startOfDay(new Date()), 1), 'yyyy-MM-dd');
}

/**
 * Returns profile fields to persist when the user opens the app with a session.
 * `null` means no DB update (already counted for today).
 */
export function nextLoginStreakUpdate(
  lastLoginDate: string | null | undefined,
  currentStreak: number | null | undefined
): { login_streak: number; last_login_date: string } | null {
  const today = localTodayString();
  const yesterday = localYesterdayString();
  const streak = currentStreak ?? 0;

  if (lastLoginDate == null || lastLoginDate === '') {
    return { login_streak: 1, last_login_date: today };
  }

  const last = lastLoginDate.slice(0, 10);

  if (last === today) {
    return null;
  }

  if (last === yesterday) {
    return { login_streak: Math.max(1, streak + 1), last_login_date: today };
  }

  return { login_streak: 1, last_login_date: today };
}
