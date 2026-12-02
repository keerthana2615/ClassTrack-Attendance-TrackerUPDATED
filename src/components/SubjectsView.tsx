import React, { useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { AttendanceStatus, Subject } from '../types/attendance';
import { calculateGoalMetrics } from '../utils/attendanceCalculations';

interface SubjectsViewProps {
  subjects: Subject[];
  defaultThreshold: number;
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onUpdateSubject: (id: string, updates: Omit<Subject, 'id'>) => void;
  onDeleteSubject: (id: string) => void;
  onQuickMark: (subjectId: string, status: AttendanceStatus) => void;
}

const COLOR_PALETTE = ['#4F46E5', '#7C3AED', '#2563EB', '#6D28D9', '#4338CA', '#3B82F6'];

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  defaultThreshold,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onQuickMark,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [faculty, setFaculty] = useState('');
  const [credits, setCredits] = useState(4);
  const [attended, setAttended] = useState(0);
  const [total, setTotal] = useState(0);
  const [targetGoal, setTargetGoal] = useState(defaultThreshold);
  const [formError, setFormError] = useState('');

  const filteredSubjects = subjects.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.faculty.toLowerCase().includes(q)
    );
  });

  const openAddForm = () => {
    setEditingId(null);
    setCode('');
    setName('');
    setFaculty('');
    setCredits(4);
    setAttended(0);
    setTotal(0);
    setTargetGoal(defaultThreshold);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (subj: Subject) => {
    setEditingId(subj.id);
    setCode(subj.code);
    setName(subj.name);
    setFaculty(subj.faculty);
    setCredits(subj.credits);
    setAttended(subj.attended);
    setTotal(subj.total);
    setTargetGoal(subj.targetGoal);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      setFormError('Subject code and subject name are required.');
      return;
    }
    if (attended < 0 || total < 0 || attended > total) {
      setFormError('Attended classes cannot exceed conducted classes.');
      return;
    }

    const payload: Omit<Subject, 'id'> = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      faculty: faculty.trim() || 'Faculty TBA',
      credits: Math.max(1, Math.min(8, Number(credits) || 3)),
      attended: Number(attended) || 0,
      total: Number(total) || 0,
      targetGoal: Math.min(100, Math.max(50, Number(targetGoal) || defaultThreshold)),
      color: COLOR_PALETTE[subjects.length % COLOR_PALETTE.length],
    };

    if (editingId) {
      const existing = subjects.find((s) => s.id === editingId);
      onUpdateSubject(editingId, { ...payload, color: existing?.color ?? payload.color });
    } else {
      onAddSubject(payload);
    }

    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by subject code, title, or faculty..."
            aria-label="Search subjects"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white hover:from-indigo-700 hover:to-violet-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Add / Edit Subject Form Drawer/Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="subject-form-title"
        >
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 id="subject-form-title" className="text-base font-semibold text-slate-900">
                {editingId ? 'Edit Subject' : 'Add New Subject'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Close subject form"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="subj-code" className="block text-xs font-medium text-slate-700 mb-1">
                    Subject Code
                  </label>
                  <input
                    id="subj-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="B25AI301"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="subj-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Subject Name
                  </label>
                  <input
                    id="subj-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Foundations of Machine Learning"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="subj-faculty"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Faculty Name
                  </label>
                  <input
                    id="subj-faculty"
                    type="text"
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    placeholder="Dr. Ananya Deshmukh"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="subj-credits"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Credits
                  </label>
                  <input
                    id="subj-credits"
                    type="number"
                    min={1}
                    max={8}
                    value={credits}
                    onChange={(e) => setCredits(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="subj-attended"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Attended
                  </label>
                  <input
                    id="subj-attended"
                    type="number"
                    min={0}
                    value={attended}
                    onChange={(e) => setAttended(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="subj-total"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Conducted
                  </label>
                  <input
                    id="subj-total"
                    type="number"
                    min={0}
                    value={total}
                    onChange={(e) => setTotal(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="subj-goal"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Target Goal (%)
                  </label>
                  <input
                    id="subj-goal"
                    type="number"
                    min={50}
                    max={100}
                    value={targetGoal}
                    onChange={(e) => setTargetGoal(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white hover:from-indigo-700 hover:to-violet-700"
                >
                  {editingId ? 'Save Changes' : 'Create Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subjects Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            {subjects.length === 0 ? 'No subjects added yet' : 'No matching subjects found'}
          </p>
          <p className="text-sm text-slate-500">
            {subjects.length === 0
              ? 'Create your first subject to start tracking attendance and goals.'
              : 'Try clearing or adjusting your search query.'}
          </p>
          {subjects.length === 0 && (
            <button
              type="button"
              onClick={openAddForm}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Add Subject
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSubjects.map((subj) => {
            const gm = calculateGoalMetrics(subj.attended, subj.total, subj.targetGoal);
            const isDeleting = confirmDeleteId === subj.id;

            return (
              <article
                key={subj.id}
                className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-slate-500 truncate">
                        {subj.code} · {subj.credits} Credits
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 mt-0.5 leading-snug">
                        {subj.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{subj.faculty}</p>
                    </div>
                    <span
                      className={`text-lg font-bold tabular-nums shrink-0 ${
                        gm.isMet ? 'text-indigo-700' : 'text-rose-700'
                      }`}
                    >
                      {gm.currentPercent.toFixed(1)}%
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        gm.isMet
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, gm.currentPercent)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                    <span>
                      Attended: <strong className="text-slate-900">{subj.attended}</strong> /{' '}
                      {subj.total}
                    </span>
                    <span>Goal: {subj.targetGoal}%</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQuickMark(subj.id, 'present')}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Present</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickMark(subj.id, 'absent')}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Absent</span>
                    </button>
                  </div>

                  {isDeleting ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSubject(subj.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(subj)}
                        aria-label={`Edit ${subj.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(subj.id)}
                        aria-label={`Delete ${subj.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
