import React from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ActivityItem,
  AttendanceStatus,
  NavTab,
  StudentProfile,
  Subject,
} from '../types/attendance';
import {
  calculateGoalMetrics,
  calculatePercentage,
  formatRelativeTime,
  getMotivationalMessage,
} from '../utils/attendanceCalculations';

interface DashboardViewProps {
  profile: StudentProfile;
  subjects: Subject[];
  activities: ActivityItem[];
  onQuickMark: (subjectId: string, status: AttendanceStatus) => void;
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  subjects,
  activities,
  onQuickMark,
  onNavigate,
}) => {
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalConducted = subjects.reduce((sum, s) => sum + s.total, 0);
  const overallPercent = calculatePercentage(totalAttended, totalConducted);
  const totalMissed = Math.max(0, totalConducted - totalAttended);

  const subjectsMeetingGoal = subjects.filter(
    (s) => calculatePercentage(s.attended, s.total) >= s.targetGoal
  ).length;
  const subjectsBelowGoal = subjects.length - subjectsMeetingGoal;

  const motivation = getMotivationalMessage(overallPercent, subjects);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (Math.min(100, overallPercent) / 100) * circumference;

  const toneStyles: Record<
    typeof motivation.tone,
    { bg: string; border: string; iconBg: string; titleColor: string }
  > = {
    excellent: {
      bg: 'bg-indigo-50/70',
      border: 'border-indigo-200',
      iconBg: 'bg-indigo-600 text-white',
      titleColor: 'text-indigo-950',
    },
    good: {
      bg: 'bg-blue-50/70',
      border: 'border-blue-200',
      iconBg: 'bg-blue-600 text-white',
      titleColor: 'text-slate-900',
    },
    warning: {
      bg: 'bg-amber-50/70',
      border: 'border-amber-200',
      iconBg: 'bg-amber-600 text-white',
      titleColor: 'text-amber-950',
    },
    critical: {
      bg: 'bg-rose-50/70',
      border: 'border-rose-200',
      iconBg: 'bg-rose-600 text-white',
      titleColor: 'text-rose-950',
    },
  };

  const activeTone = toneStyles[motivation.tone];

  return (
    <div className="space-y-6">
      {/* Hero Attendance Summary + Motivational Banner */}
      <section className="rounded-xl bg-white border border-slate-200 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-indigo-600">
                {profile.semester} · {profile.course} · Section {profile.section}
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
                Welcome back, {profile.name}
              </h2>
              <p className="text-sm text-slate-600">
                USN <span className="font-mono text-slate-800">{profile.usn}</span> ·{' '}
                {profile.university}
              </p>
            </div>

            {/* Motivational Message Card */}
            <div
              className={`rounded-lg border ${activeTone.border} ${activeTone.bg} p-4 flex items-start gap-3.5`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${activeTone.iconBg}`}
              >
                <Award className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className={`text-sm font-semibold ${activeTone.titleColor}`}>
                  {motivation.headline}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                  {motivation.message}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Circular Attendance Gauge & Key Ratios */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row items-center gap-6 lg:justify-end">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 124 124" aria-hidden="true">
                <defs>
                  <linearGradient id="classtrackRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
                <circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="10"
                />
                <circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke="url(#classtrackRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {overallPercent.toFixed(1)}%
                </span>
                <span className="text-[11px] font-medium text-slate-500">Overall</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-4 w-full sm:w-auto">
              <div>
                <p className="text-xs text-slate-500">Classes Attended</p>
                <p className="text-xl font-bold text-slate-900 tabular-nums">
                  {totalAttended}
                  <span className="text-sm font-normal text-slate-400">/{totalConducted}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Classes Missed</p>
                <p className="text-xl font-bold text-slate-900 tabular-nums">{totalMissed}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Goals Met</p>
                <p className="text-xl font-bold text-indigo-600 tabular-nums">
                  {subjectsMeetingGoal}
                  <span className="text-sm font-normal text-slate-400">/{subjects.length}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Need Focus</p>
                <p
                  className={`text-xl font-bold tabular-nums ${
                    subjectsBelowGoal > 0 ? 'text-amber-600' : 'text-emerald-600'
                  }`}
                >
                  {subjectsBelowGoal}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace: Goals Progress & Quick Mark + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 7 cols: Subject Attendance & Goal Progress */}
        <section className="xl:col-span-7 rounded-xl bg-white border border-slate-200 flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Subject Attendance &amp; Goal Progress
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Quick-mark today&apos;s session or inspect target requirements
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
            >
              <span>Manage Goals</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">No subjects added yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('subjects')}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Add First Subject
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {subjects.map((subj) => {
                const gm = calculateGoalMetrics(subj.attended, subj.total, subj.targetGoal);
                const barWidth = Math.min(100, gm.currentPercent);
                const barColor = gm.isMet
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600'
                  : gm.status === 'attention'
                  ? 'bg-amber-500'
                  : 'bg-rose-500';

                return (
                  <div
                    key={subj.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {subj.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            <span className="font-mono">{subj.code}</span> · {subj.attended}/
                            {subj.total} attended · Target {gm.targetPercent}%
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`text-sm font-bold tabular-nums ${
                              gm.isMet
                                ? 'text-indigo-700'
                                : gm.status === 'attention'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                            }`}
                          >
                            {gm.currentPercent.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar with Goal Threshold Marker */}
                      <div className="relative h-2 w-full rounded-full bg-slate-100 overflow-visible">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${barWidth}%` }}
                        />
                        <div
                          title={`Target: ${gm.targetPercent}%`}
                          className="absolute top-[-3px] h-3.5 w-0.5 bg-slate-900/60"
                          style={{ left: `${Math.min(99, gm.targetPercent)}%` }}
                        />
                      </div>

                      <p className="text-xs text-slate-600 tabular-nums">
                        {gm.impossibleExact100 ? (
                          'Target 100% requires perfect attendance from start'
                        ) : gm.isMet ? (
                          <>
                            <span className="font-medium text-emerald-700">Goal achieved</span> ·{' '}
                            {gm.classesCanMiss > 0
                              ? `Safe margin: ${gm.classesCanMiss} ${
                                  gm.classesCanMiss === 1 ? 'class' : 'classes'
                                }`
                              : 'Attend next class to build margin'}
                          </>
                        ) : (
                          <>
                            <span className="font-medium text-amber-700">
                              Attend {gm.classesNeeded} more consecutive{' '}
                              {gm.classesNeeded === 1 ? 'class' : 'classes'}
                            </span>{' '}
                            to reach {gm.targetPercent}%
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onQuickMark(subj.id, 'present')}
                        title={`Mark Present for ${subj.code}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Present</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickMark(subj.id, 'absent')}
                        title={`Mark Absent for ${subj.code}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors whitespace-nowrap"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Absent</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right 5 cols: Recent Activity Section + Quick Links */}
        <div className="xl:col-span-5 space-y-6">
          <section className="rounded-xl bg-white border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Recent Activity</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest attendance marks, goal updates, and changes
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('records')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                All Records
              </button>
            </div>

            {activities.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No recent activity logged yet. Mark a class or update a goal to see updates here.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activities.slice(0, 7).map((item) => {
                  const iconStyle =
                    item.type === 'attendance_present'
                      ? 'bg-indigo-50 text-indigo-600'
                      : item.type === 'attendance_absent'
                      ? 'bg-rose-50 text-rose-600'
                      : item.type === 'goal_updated'
                      ? 'bg-violet-50 text-violet-600'
                      : 'bg-blue-50 text-blue-600';

                  const IconComponent =
                    item.type === 'attendance_present'
                      ? Check
                      : item.type === 'attendance_absent'
                      ? X
                      : item.type === 'goal_updated'
                      ? Target
                      : TrendingUp;

                  return (
                    <div key={item.id} className="px-6 py-3.5 flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}
                      >
                        <IconComponent className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {item.title}
                            {item.subjectName ? ` · ${item.subjectName}` : ''}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                            <Clock className="h-3 w-3" />
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Academic Standing Quick Card */}
          <section className="rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-indigo-100">Semester Readiness</p>
                <h3 className="text-lg font-bold mt-1">
                  University Minimum: {profile.defaultThreshold}%
                </h3>
                <p className="text-xs text-indigo-100 mt-1.5 leading-relaxed">
                  Generate an official subject-wise eligibility report or analyze weekly attendance
                  trends anytime.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors whitespace-nowrap"
              >
                View Academic Report
              </button>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="rounded-lg bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25 transition-colors whitespace-nowrap"
              >
                Open Analytics
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
