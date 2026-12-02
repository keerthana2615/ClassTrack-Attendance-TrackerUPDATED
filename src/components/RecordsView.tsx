import React, { useState } from 'react';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import { AttendanceRecord, Subject } from '../types/attendance';
import { formatDateDisplay } from '../utils/attendanceCalculations';

interface RecordsViewProps {
  subjects: Subject[];
  records: AttendanceRecord[];
  onOpenQuickMark: () => void;
  onToggleRecordStatus: (recordId: string) => void;
  onDeleteRecord: (recordId: string) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({
  subjects,
  records,
  onOpenQuickMark,
  onToggleRecordStatus,
  onDeleteRecord,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'present' | 'absent'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const filteredRecords = records
    .filter((r) => {
      if (subjectFilter !== 'all' && r.subjectId !== subjectFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const subj = subjectMap.get(r.subjectId);
        const matchesSubj =
          subj &&
          (subj.name.toLowerCase().includes(q) || subj.code.toLowerCase().includes(q));
        const matchesNote = (r.note ?? '').toLowerCase().includes(q);
        const matchesDate = r.date.includes(q);
        if (!matchesSubj && !matchesNote && !matchesDate) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });

  const presentCount = filteredRecords.filter((r) => r.status === 'present').length;
  const absentCount = filteredRecords.length - presentCount;

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subject, topic, or YYYY-MM-DD..."
                aria-label="Search attendance records"
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 self-start">
              {(['all', 'present', 'absent'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                    statusFilter === status
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenQuickMark}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white hover:from-indigo-700 hover:to-violet-700 whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add Entry</span>
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500 tabular-nums">
          <span>
            Showing <strong className="text-slate-800">{filteredRecords.length}</strong> entries
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Present: <strong className="text-indigo-700">{presentCount}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Absent: <strong className="text-rose-700">{absentCount}</strong>
          </span>
        </div>
      </div>

      {/* Records Table */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">No attendance records match</p>
            <p className="text-sm text-slate-500">
              Log a new class session or adjust your active filters.
            </p>
            <button
              type="button"
              onClick={onOpenQuickMark}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Mark First Session
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Subject</th>
                  <th className="py-3 px-5">Session</th>
                  <th className="py-3 px-5">Topic / Note</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((rec) => {
                  const subj = subjectMap.get(rec.subjectId);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                        {formatDateDisplay(rec.date)}
                      </td>
                      <td className="py-3.5 px-5 min-w-[200px]">
                        <p className="font-medium text-slate-900">
                          {subj?.name ?? 'Removed Subject'}
                        </p>
                        <p className="text-xs font-mono text-slate-500">{subj?.code ?? '—'}</p>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {rec.sessionType}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600 max-w-xs truncate">
                        {rec.note || '—'}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleRecordStatus(rec.id)}
                          title="Click to toggle Present / Absent"
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                            rec.status === 'present'
                              ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          {rec.status === 'present' ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Present</span>
                            </>
                          ) : (
                            <>
                              <X className="h-3.5 w-3.5" />
                              <span>Absent</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label="Delete attendance record"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
