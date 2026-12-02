import React from 'react';
import { Download, Printer } from 'lucide-react';
import { AttendanceRecord, StudentProfile, Subject } from '../types/attendance';
import {
  calculateGoalMetrics,
  calculatePercentage,
  exportAttendanceCsv,
  getMotivationalMessage,
} from '../utils/attendanceCalculations';

interface ReportsViewProps {
  profile: StudentProfile;
  subjects: Subject[];
  records: AttendanceRecord[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  profile,
  subjects,
  records,
}) => {
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalConducted = subjects.reduce((sum, s) => sum + s.total, 0);
  const overallPercent = calculatePercentage(totalAttended, totalConducted);
  const motivation = getMotivationalMessage(overallPercent, subjects);

  const eligibleCount = subjects.filter(
    (s) => calculatePercentage(s.attended, s.total) >= profile.defaultThreshold
  ).length;

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="no-print rounded-xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Semester Attendance Summary Report
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Download as CSV spreadsheet or print an academic copy
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => exportAttendanceCsv(profile, subjects, records)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Download CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-violet-700 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-indigo-600">{profile.university}</p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">
              ClassTrack — Student Attendance Statement
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {profile.name} · USN <span className="font-mono text-slate-900">{profile.usn}</span> ·{' '}
              {profile.course} ({profile.section}) · {profile.semester}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-slate-500">Overall Attendance</p>
            <p className="text-3xl font-bold text-indigo-700 tabular-nums">
              {overallPercent.toFixed(1)}%
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              {totalAttended} / {totalConducted} sessions attended
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs text-slate-500">University Minimum</p>
            <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
              {profile.defaultThreshold}%
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Eligible Subjects (&ge; {profile.defaultThreshold}%)</p>
            <p className="text-lg font-bold text-emerald-700 mt-0.5 tabular-nums">
              {eligibleCount} of {subjects.length}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Performance Standing</p>
            <p className="text-sm font-semibold text-slate-900 mt-1">{motivation.headline}</p>
          </div>
        </div>

        {/* Subject Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4">Faculty</th>
                <th className="py-3 px-4 text-right">Attended</th>
                <th className="py-3 px-4 text-right">Conducted</th>
                <th className="py-3 px-4 text-right">Attendance %</th>
                <th className="py-3 px-4 text-right">Personal Goal</th>
                <th className="py-3 px-4 text-right">Classes to Goal</th>
                <th className="py-3 px-4">Eligibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
              {subjects.map((subj) => {
                const gm = calculateGoalMetrics(subj.attended, subj.total, subj.targetGoal);
                const isEligible = gm.currentPercent >= profile.defaultThreshold;
                return (
                  <tr key={subj.id}>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700">{subj.code}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{subj.name}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{subj.faculty}</td>
                    <td className="py-3 px-4 text-right">{subj.attended}</td>
                    <td className="py-3 px-4 text-right">{subj.total}</td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {gm.currentPercent.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right text-indigo-700 font-medium">
                      {gm.targetPercent}%
                    </td>
                    <td className="py-3 px-4 text-right">
                      {gm.isMet ? '0 (Met)' : gm.impossibleExact100 ? 'N/A' : gm.classesNeeded}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold ${
                          isEligible ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isEligible ? 'Eligible' : 'Shortage'}
                      </span>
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
