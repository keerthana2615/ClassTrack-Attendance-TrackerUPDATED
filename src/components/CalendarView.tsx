import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { AttendanceRecord, AttendanceStatus, SessionType, Subject } from '../types/attendance';
import { formatDateDisplay, getTodayIsoDate } from '../utils/attendanceCalculations';

interface CalendarViewProps {
  subjects: Subject[];
  records: AttendanceRecord[];
  onAddRecord: (payload: {
    subjectId: string;
    date: string;
    status: AttendanceStatus;
    sessionType: SessionType;
    note: string;
  }) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  subjects,
  records,
  onAddRecord,
}) => {
  const todayIso = getTodayIsoDate();
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  const [quickSubjectId, setQuickSubjectId] = useState<string>(subjects[0]?.id ?? '');
  const [quickStatus, setQuickStatus] = useState<AttendanceStatus>('present');
  const [quickSession, setQuickSession] = useState<SessionType>('Lecture');
  const [quickNote, setQuickNote] = useState<string>('');

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const recordsByDate = new Map<string, AttendanceRecord[]>();
  for (const r of records) {
    const list = recordsByDate.get(r.date) ?? [];
    list.push(r);
    recordsByDate.set(r.date, list);
  }

  const selectedRecords = recordsByDate.get(selectedDate) ?? [];

  const handlePrevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));
  const handleToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(todayIso);
  };

  const resolvedQuickSubjectId = subjects.some((s) => s.id === quickSubjectId)
    ? quickSubjectId
    : subjects[0]?.id ?? '';

  const handleLogOnDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedQuickSubjectId) return;
    onAddRecord({
      subjectId: resolvedQuickSubjectId,
      date: selectedDate,
      status: quickStatus,
      sessionType: quickSession,
      note: quickNote.trim(),
    });
    setQuickNote('');
  };

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Monthly Grid */}
      <section className="xl:col-span-8 rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </h2>
            <p className="text-xs text-slate-500">
              Select a date to inspect logged sessions or record attendance
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToday}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarCells.map((dayNum, idx) => {
            if (dayNum === null) {
              return <div key={`empty-${idx}`} className="h-20 rounded-lg bg-slate-50/50" />;
            }

            const dateIso = `${year}-${String(month + 1).padStart(2, '0')}-${String(
              dayNum
            ).padStart(2, '0')}`;
            const dayRecords = recordsByDate.get(dateIso) ?? [];
            const presentCount = dayRecords.filter((r) => r.status === 'present').length;
            const absentCount = dayRecords.length - presentCount;
            const isSelected = selectedDate === dateIso;
            const isToday = todayIso === dateIso;

            return (
              <button
                key={dateIso}
                type="button"
                onClick={() => setSelectedDate(dateIso)}
                className={`h-20 rounded-lg border p-2 text-left flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                    : isToday
                    ? 'border-blue-300 bg-blue-50/40 hover:bg-slate-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    isSelected
                      ? 'text-indigo-700'
                      : isToday
                      ? 'text-blue-700'
                      : 'text-slate-800'
                  }`}
                >
                  {dayNum}
                </span>

                {dayRecords.length > 0 && (
                  <div className="space-y-0.5 text-[11px] font-medium tabular-nums">
                    {presentCount > 0 && (
                      <div className="text-indigo-700 truncate">{presentCount}P</div>
                    )}
                    {absentCount > 0 && (
                      <div className="text-rose-600 truncate">{absentCount}A</div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Day Panel */}
      <aside className="xl:col-span-4 space-y-6">
        <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-indigo-600">Selected Date</p>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              {formatDateDisplay(selectedDate)}
            </h3>
          </div>

          {selectedRecords.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 border-y border-slate-100">
              No classes logged on this date yet. Use the form below to record a session.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 border-y border-slate-100">
              {selectedRecords.map((rec) => {
                const subj = subjectMap.get(rec.subjectId);
                return (
                  <div key={rec.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {subj?.name ?? 'Removed Subject'}
                      </p>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono">{subj?.code}</span> · {rec.sessionType}
                        {rec.note ? ` · ${rec.note}` : ''}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                        rec.status === 'present' ? 'text-indigo-700' : 'text-rose-700'
                      }`}
                    >
                      {rec.status === 'present' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                      {rec.status === 'present' ? 'Present' : 'Absent'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {subjects.length > 0 && (
            <form onSubmit={handleLogOnDate} className="space-y-3 pt-1">
              <p className="text-xs font-semibold text-slate-800">
                Log Class on {formatDateDisplay(selectedDate)}
              </p>

              <select
                value={resolvedQuickSubjectId}
                onChange={(e) => setQuickSubjectId(e.target.value)}
                aria-label="Select subject for selected date"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={quickSession}
                  onChange={(e) => setQuickSession(e.target.value as SessionType)}
                  aria-label="Session type"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Lecture">Lecture</option>
                  <option value="Lab">Lab</option>
                  <option value="Tutorial">Tutorial</option>
                </select>

                <select
                  value={quickStatus}
                  onChange={(e) => setQuickStatus(e.target.value as AttendanceStatus)}
                  aria-label="Attendance status"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                </select>
              </div>

              <input
                type="text"
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder="Topic or note (optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-violet-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Record Session</span>
              </button>
            </form>
          )}
        </section>
      </aside>
    </div>
  );
};
