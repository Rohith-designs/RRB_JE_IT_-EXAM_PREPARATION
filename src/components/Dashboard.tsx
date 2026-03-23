import { useMemo } from 'react';
import { formatDistanceToNow, format, startOfDay } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Clock, CheckCircle, AlertCircle, Calendar, Loader2 } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useSubjects } from '@/hooks/useSubjects';
import { useTasks } from '@/hooks/useTasks';
import { formatExamCountdownSubtitle, getExamCountdown } from '@/lib/examCountdown';
import { getTodaysRrbJeItFocusArea, resolveTodaysFocusDisplay } from '@/lib/rrbJeItFocus';
import { StudyTimer } from './StudyTimer';

export const Dashboard = () => {
  const { data: profile, isPending: profileLoading } = useProfile();
  const { data: subjects, isPending: subjectsLoading } = useSubjects();
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();

  const todayKey = format(startOfDay(new Date()), 'yyyy-MM-dd');
  const todaysFocus = useMemo(() => {
    const area = getTodaysRrbJeItFocusArea();
    return resolveTodaysFocusDisplay(area, subjects ?? []);
  }, [subjects, todayKey]);

  const recentActivity = useMemo(() => {
    if (!tasks.length) return [];

    return [...tasks]
      .filter((t) => t.completed)
      .sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      )
      .slice(0, 10)
      .map((t) => {
        const subject = t.subjects && typeof t.subjects === 'object' && 'name' in t.subjects
          ? (t.subjects as { name: string }).name
          : null;
        const item = subject ? `${t.title} · ${subject}` : t.title;
        return {
          id: t.id,
          action: 'Completed' as const,
          item,
          time: formatDistanceToNow(new Date(t.updated_at), { addSuffix: true }),
        };
      });
  }, [tasks]);

  const streakCount = profile?.login_streak ?? 0;
  const streakLabel =
    streakCount === 0 ? '0 days' : `${streakCount} ${streakCount === 1 ? 'day' : 'days'}`;

  const examCountdown = useMemo(
    () => getExamCountdown(profile?.target_date),
    [profile?.target_date, todayKey]
  );
  const examName = profile?.exam_target?.trim() || 'RRB JE IT';
  const examSubtitle = formatExamCountdownSubtitle(examCountdown);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">
          Welcome back, {profile?.full_name?.trim() || 'Student'}!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-600">Today&apos;s focus (RRB JE IT)</p>
                {subjectsLoading ? (
                  <div className="flex items-center gap-2 py-2">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  </div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900 truncate">
                      {todaysFocus.headline}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 leading-snug">
                      {todaysFocus.examContext}
                    </p>
                    {todaysFocus.footnote ? (
                      <p className="text-xs text-gray-400 mt-0.5">{todaysFocus.footnote}</p>
                    ) : null}
                  </>
                )}
              </div>
              <Target className="h-8 w-8 shrink-0 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Login streak</p>
                {profileLoading ? (
                  <div className="flex items-center gap-2 py-1">
                    <Loader2 className="h-6 w-6 animate-spin text-green-600" />
                  </div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900">{streakLabel}</p>
                    <p className="text-xs text-green-600">
                      {streakCount > 0
                        ? 'Keep it up!'
                        : 'Open the app once per day to grow your streak.'}
                    </p>
                  </>
                )}
              </div>
              <Calendar className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-600">Next exam</p>
                {profileLoading ? (
                  <div className="flex items-center gap-2 py-2">
                    <Loader2 className="h-6 w-6 animate-spin text-orange-600" />
                  </div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900 truncate">{examName}</p>
                    <p
                      className={`text-xs mt-1 leading-snug ${
                        examCountdown.kind === 'past'
                          ? 'text-amber-600'
                          : examCountdown.kind === 'today'
                            ? 'text-orange-700'
                            : 'text-gray-500'
                      }`}
                    >
                      {examSubtitle}
                    </p>
                  </>
                )}
              </div>
              <AlertCircle className="h-8 w-8 shrink-0 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Study Timer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StudyTimer />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tasksLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-500 py-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading activity…
                </div>
              ) : recentActivity.length === 0 ? (
                <p className="text-sm text-gray-500 py-2">
                  No completed tasks yet. Finish a task in Tasks to see your activity here.
                </p>
              ) : (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-4">
                    <div className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {activity.action}{' '}
                        <span className="text-gray-600 font-normal">{activity.item}</span>
                      </p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
