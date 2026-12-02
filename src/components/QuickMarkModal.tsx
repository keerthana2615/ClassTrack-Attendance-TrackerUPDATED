import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { AttendanceStatus, SessionType, Subject } from '../types/attendance';
import { getTodayIsoDate } from '../utils/attendanceCalculations';

interface QuickMarkModalProps {
  isOpen: boolean;
  subjects: Subject[];
  defaultDate?: string;
  onClose: () => void;
  onSubmit: (payload: {
    subjectId: string;
    date: string;
    status: AttendanceStatus;
    sessionType: SessionType;
    note: string;
  }) => void;
}

export const QuickMarkModal: React.FC<QuickMarkModalProps> = ({
  isOpen,
  subjects,
  defaultDate,
  onClose,
  onSubmit,
}) => {
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? '');
  const [date, setDate] = useState<string>(defaultDate || getTodayIsoDate());
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [sessionType, setSessionType] = useState<SessionType>('Lecture');
  const [note, setNote] = useState<string>('');

  if (!isOpen) return null;

  const resolvedSubjectId = subjects.some((s) => s.id === subjectId)
    ? subjectId
    : subjects[0]?.id ?? '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedSubjectId) return;
    onSubmit({
      subjectId: resolvedSubjectId,
      date: date || getTodayIsoDate(),
      status,
      sessionType,
      note: note.trim(),
    });
    setNote('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-mark-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="quick-mark-title" className="text-base font-semibold text-slate-900">
            Mark Class Attendance
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {subjects.length === 0 ? (
          <div className="p-6 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Add at least one subject in Subject Management before marking attendance.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label
                htmlFor="qm-subject"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Subject
              </label>
              <select
                id="qm-subject"
                value={resolvedSubjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {subjects.map((subj) => (
                  <option key={subj.id} value={subj.id}>
                    {subj.code} — {subj.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="qm-date"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Date
                </label>
                <input
                  id="qm-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="qm-session"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Session Type
                </label>
                <select
                  id="qm-session"
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value as SessionType)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="Lecture">Lecture</option>
                  <option value="Lab">Lab</option>
                  <option value="Tutorial">Tutorial</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Attendance Status
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('present')}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                    status === 'present'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Check className="h-4 w-4" />
                  <span>Present</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('absent')}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                    status === 'absent'
                      ? 'border-rose-600 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <X className="h-4 w-4" />
                  <span>Absent</span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="qm-note"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Topic / Note (Optional)
              </label>
              <input
                id="qm-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Support Vector Machines lecture"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white hover:from-indigo-700 hover:to-violet-700"
              >
                Save Attendance
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
