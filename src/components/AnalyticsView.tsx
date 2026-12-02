import React from 'react';
import { AttendanceRecord, Subject } from '../types/attendance';
import { calculateGoalMetrics, calculatePercentage } from '../utils/attendanceCalculations';

interface AnalyticsViewProps {
  subjects: Subject[];
  records: AttendanceRecord[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ subjects, records }) => {
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalConducted = subjects.reduce((sum, s) => sum + s.total, 0);
  const overallPercent = calculatePercentage(totalAttended, totalConducted);

  const sortedByPercent = [...subjects].sort(
    (a, b) => calculatePercentage(b.attended, b.total) - calculatePercentage(a.attended, a.total)
  );
  const topSubject = sortedByPercent[0];
  const lowestSubject = sortedByPercent[sortedByPercent.length - 1];

  // Build weekly trend over the last 5 weeks from attendance records
  const weekBuckets: { label: string; present: number; total: number; percent: number }[] = [];
  const today = new Date();
  for (let w = 4; w >= 0; w--) {
    const end = new Date(today);
    end.setDate(today.getDate() - w * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);

    const startIso = start.toISOString().slice(0, 10);
    const endIso = end.toISOString().slice(0, 10);
    const weekRecs = records.filter((r) => r.date >= startIso && r.date <= endIso);
    const present = weekRecs.filter((r) => r.status === 'present').length;
    const total = weekRecs.length;
    const label = `${start.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    })}`;
    weekBuckets.push({
      label,
      present,
      total,
      percent: total > 0 ? Math.round((present / total) * 100) : overallPercent,
    });
  }

  return (
    <div className="space-y-6">
      {/* Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Cumulative Attendance Rate</p>
          <p className="text-2xl font-bold text-indigo-700 mt-1 tabular-nums">
            {overallPercent.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {totalAttended} present · {totalConducted - totalAttended} absent
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Highest Attendance</p>
          <p className="text-lg font-bold text-slate-900 mt-1 truncate">
            {topSubject ? topSubject.name : '—'}
          </p>
          <p className="text-xs text-emerald-700 font-medium mt-1 tabular-nums">
            {topSubject
              ? `${calculatePercentage(topSubject.attended, topSubject.total).toFixed(1)}% (${
                  topSubject.code
                })`
              : 'No subjects'}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Needs Most Attention</p>
          <p className="text-lg font-bold text-slate-900 mt-1 truncate">
            {lowestSubject ? lowestSubject.name : '—'}
          </p>
          <p className="text-xs text-amber-700 font-medium mt-1 tabular-nums">
            {lowestSubject
              ? `${calculatePercentage(lowestSubject.attended, lowestSubject.total).toFixed(1)}% (${
                  lowestSubject.code
                })`
              : 'No subjects'}
          </p>
        </div>
      </section>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject-wise Current vs Target Bar Chart */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Subject Performance vs Target Goal
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Current percentage compared against individual target thresholds
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
                Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-0.5 bg-slate-900" />
                Target
              </span>
            </div>
          </div>

          {subjects.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Add subjects to view comparative analytics.
            </p>
          ) : (
            <div className="space-y-4">
              {subjects.map((subj) => {
                const gm = calculateGoalMetrics(subj.attended, subj.total, subj.targetGoal);
                return (
                  <div key={subj.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 truncate pr-2">
                        <span className="font-mono text-slate-500 mr-1.5">{subj.code}</span>
                        {subj.name}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                        {gm.currentPercent.toFixed(1)}% / {gm.targetPercent}%
                      </span>
                    </div>
                    <div className="relative h-6 w-full rounded-md bg-slate-100 overflow-visible">
                      <div
                        className={`h-6 rounded-md transition-all duration-300 ${
                          gm.isMet
                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, gm.currentPercent)}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-slate-900"
                        style={{ left: `${Math.min(99, gm.targetPercent)}%` }}
                        title={`Target: ${gm.targetPercent}%`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Weekly Trend Chart */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">5-Week Attendance Trend</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Weekly attendance rate derived from logged session records
            </p>
          </div>

          <div className="grid grid-cols-5 gap-3 items-end h-52 pt-4 border-b border-slate-200 pb-3">
            {weekBuckets.map((bucket) => (
              <div key={bucket.label} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-mono font-semibold text-slate-700 tabular-nums">
                  {Math.round(bucket.percent)}%
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end bg-slate-100 rounded-md overflow-hidden">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-indigo-600 to-violet-500 transition-all duration-300"
                    style={{ height: `${Math.max(8, Math.min(100, bucket.percent))}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500 text-center whitespace-nowrap">
                  {bucket.label}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Weeks without logged daily records reflect your semester baseline average (
            <span className="font-semibold text-slate-700 tabular-nums">
              {overallPercent.toFixed(1)}%
            </span>
            ).
          </p>
        </section>
      </div>

      {/* Detailed Breakdown Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">Subject Variance Matrix</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Code</th>
                <th className="py-3 px-5">Subject</th>
                <th className="py-3 px-5 text-right">Conducted</th>
                <th className="py-3 px-5 text-right">Attended</th>
                <th className="py-3 px-5 text-right">Missed</th>
                <th className="py-3 px-5 text-right">Current %</th>
                <th className="py-3 px-5 text-right">Target %</th>
                <th className="py-3 px-5 text-right">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
              {subjects.map((subj) => {
                const gm = calculateGoalMetrics(subj.attended, subj.total, subj.targetGoal);
                return (
                  <tr key={subj.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono text-xs text-slate-600">{subj.code}</td>
                    <td className="py-3 px-5 font-medium text-slate-900">{subj.name}</td>
                    <td className="py-3 px-5 text-right text-slate-700">{subj.total}</td>
                    <td className="py-3 px-5 text-right text-slate-700">{subj.attended}</td>
                    <td className="py-3 px-5 text-right text-slate-700">
                      {Math.max(0, subj.total - subj.attended)}
                    </td>
                    <td className="py-3 px-5 text-right font-semibold text-slate-900">
                      {gm.currentPercent.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5 text-right text-slate-600">{gm.targetPercent}%</td>
                    <td
                      className={`py-3 px-5 text-right font-semibold ${
                        gm.gapPercent >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {gm.gapPercent >= 0 ? `+${gm.gapPercent.toFixed(1)}%` : `${gm.gapPercent.toFixed(1)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
