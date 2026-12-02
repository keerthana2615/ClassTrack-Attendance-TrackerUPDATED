import React, { useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Plus,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { AttendanceStatus, NavTab, Subject } from '../types/attendance';
import {
  calculateGoalMetrics,
  calculatePercentage,
  getMotivationalMessage,
  getSubjectMotivation,
} from '../utils/attendanceCalculations';

interface AttendanceGoalsViewProps {
  subjects: Subject[];
  onUpdateTarget: (subjectId: string, newTarget: number) => void;
  onQuickMark: (subjectId: string, status: AttendanceStatus) => void;
  onNavigate: (tab: NavTab) => void;
}

const PRESET_GOALS = [75, 80, 85, 90];

export const AttendanceGoalsView: React.FC<AttendanceGoalsViewProps> = ({
  subjects,
  onUpdateTarget,
  onQuickMark,
  onNavigate,
}) => {
  const [draftTargets, setDraftTargets] = useState<Record<string, number>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalConducted = subjects.reduce((sum, s) => sum + s.total, 0);
  const overallPercent = calculatePercentage(totalAttended, totalConducted);
  const motivation = getMotivationalMessage(overallPercent, subjects);

  const goalSummary = subjects.reduce(
    (acc, s) => {
      const gm = calculateGoalMetrics(s.attended, s.total, s.targetGoal);
      if (gm.isMet) acc.met += 1;
      else acc.below += 1;
      acc.totalNeeded += gm.classesNeeded;
      return acc;
    },
    { met: 0, below: 0, totalNeeded: 0 }
  );

  const avgTarget =
    subjects.length > 0
      ? Math.round(
          (subjects.reduce((sum, s) => sum + s.targetGoal, 0) / subjects.length) * 10
        ) / 10
      : 75;

  const handleTargetSave = (subjectId: string, value: number) => {
    const clamped = Math.min(100, Math.max(50, Math.round(value)));
    onUpdateTarget(subjectId, clamped);
    setDraftTargets((prev) => {
      const next = { ...prev };
      delete next[subjectId];
      return next;
    });
    setSavedNoticeId(subjectId);
    window.setTimeout(() => {
      setSavedNoticeId((curr) => (curr === subjectId ? null : curr));
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Overall Attendance</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {overallPercent.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {totalAttended} of {totalConducted} total classes
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Average Target Goal</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1 tabular-nums">{avgTarget}%</p>
          <p className="text-xs text-slate-500 mt-1">Across {subjects.length} enrolled subjects</p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Subjects On Target</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
            {goalSummary.met}
            <span className="text-sm font-normal text-slate-400">/{subjects.length}</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {goalSummary.below === 0
              ? 'All goals currently met'
              : `${goalSummary.below} ${goalSummary.below === 1 ? 'subject' : 'subjects'} below target`}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Recovery Classes Needed</p>
          <p className="text-2xl font-bold text-violet-700 mt-1 tabular-nums">
            {goalSummary.totalNeeded}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Total consecutive classes across lagging subjects
          </p>
        </div>
      </section>

      {/* Motivational Insight Banner */}
      <section className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/15">
            <Award className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-base font-semibold">{motivation.headline}</p>
            <p className="text-sm text-indigo-100 mt-1 leading-relaxed max-w-3xl">
              {motivation.message}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('subjects')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Subject</span>
        </button>
      </section>

      {/* Subject Goal Cards Grid */}
      {subjects.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-12 text-center space-y-3">
          <Target className="h-8 w-8 text-indigo-500 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900">No subjects to set goals for</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Add your semester subjects first so you can assign target attendance percentages and track
            recovery plans.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Go to Subject Management
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {subjects.map((subj) => {
            const activeTarget = draftTargets[subj.id] ?? subj.targetGoal;
            const hasUnsavedDraft =
              draftTargets[subj.id] !== undefined && draftTargets[subj.id] !== subj.targetGoal;
            const gm = calculateGoalMetrics(subj.attended, subj.total, activeTarget);
            const subjectMotivation = getSubjectMotivation(gm, subj.code);

            const statusLabel =
              gm.status === 'exceeding'
                ? 'Exceeding Goal'
                : gm.status === 'ontrack'
                ? 'On Target'
                : gm.status === 'attention'
                ? 'Slightly Below'
                : 'Needs Recovery';

            const statusTextColor =
              gm.status === 'exceeding' || gm.status === 'ontrack'
                ? 'text-emerald-700'
                : gm.status === 'attention'
                ? 'text-amber-700'
                : 'text-rose-700';

            const progressBarColor =
              gm.isMet
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600'
                : gm.status === 'attention'
                ? 'bg-amber-500'
                : 'bg-rose-500';

            return (
              <article
                key={subj.id}
                className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-mono">
                        {subj.code} · {subj.faculty} · {subj.credits} Credits
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 mt-1 truncate">
                        {subj.name}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {gm.currentPercent.toFixed(1)}%
                      </p>
                      <p className={`text-xs font-semibold ${statusTextColor}`}>{statusLabel}</p>
                    </div>
                  </div>

                  {/* Goal Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 tabular-nums">
                        Attended <strong className="text-slate-900">{subj.attended}</strong> of{' '}
                        <strong className="text-slate-900">{subj.total}</strong> classes
                      </span>
                      <span className="font-medium text-indigo-700 tabular-nums">
                        Goal: {gm.targetPercent}% ({gm.progressRatio.toFixed(0)}% of target)
                      </span>
                    </div>

                    <div className="relative h-3 w-full rounded-full bg-slate-100 overflow-visible">
                      <div
                        className={`h-3 rounded-full transition-all duration-300 ${progressBarColor}`}
                        style={{ width: `${Math.min(100, gm.currentPercent)}%` }}
                      />
                      <div
                        title={`Target ${gm.targetPercent}%`}
                        className="absolute -top-1 h-5 w-0.5 bg-slate-900"
                        style={{ left: `${Math.min(99, gm.targetPercent)}%` }}
                      />
                    </div>
                  </div>

                  {/* Additional Classes Needed / Margin Highlight */}
                  <div
                    className={`rounded-lg border p-3.5 flex items-start gap-3 ${
                      gm.isMet
                        ? 'border-indigo-100 bg-indigo-50/60'
                        : gm.status === 'attention'
                        ? 'border-amber-200 bg-amber-50/70'
                        : 'border-rose-200 bg-rose-50/70'
                    }`}
                  >
                    <TrendingUp
                      className={`h-4 w-4 mt-0.5 shrink-0 ${
                        gm.isMet
                          ? 'text-indigo-600'
                          : gm.status === 'attention'
                          ? 'text-amber-600'
                          : 'text-rose-600'
                      }`}
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-slate-900 tabular-nums">
                        {gm.impossibleExact100
                          ? '100% target cannot be reached after a missed class'
                          : gm.isMet
                          ? gm.classesCanMiss > 0
                            ? `Buffer available: ${gm.classesCanMiss} ${
                                gm.classesCanMiss === 1 ? 'class' : 'classes'
                              } can be missed`
                            : 'Zero buffer — attend the next session to stay safe'
                          : `Attend ${gm.classesNeeded} additional consecutive ${
                              gm.classesNeeded === 1 ? 'class' : 'classes'
                            } to reach ${gm.targetPercent}%`}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {subjectMotivation}
                      </p>
                    </div>
                  </div>

                  {/* Target Percentage Setter */}
                  <div className="pt-1 space-y-3 border-t border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor={`goal-slider-${subj.id}`}
                        className="text-xs font-semibold text-slate-700"
                      >
                        Set Target Attendance (%)
                      </label>
                      <div className="flex items-center gap-1.5">
                        {PRESET_GOALS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleTargetSave(subj.id, preset)}
                            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors tabular-nums ${
                              activeTarget === preset && !hasUnsavedDraft
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {preset}%
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        id={`goal-slider-${subj.id}`}
                        type="range"
                        min={50}
                        max={100}
                        step={1}
                        value={activeTarget}
                        onChange={(e) =>
                          setDraftTargets((prev) => ({
                            ...prev,
                            [subj.id]: Number(e.target.value),
                          }))
                        }
                        className="flex-1 accent-indigo-600 cursor-pointer"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          aria-label={`Target percentage for ${subj.name}`}
                          min={50}
                          max={100}
                          value={activeTarget}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (!Number.isNaN(val)) {
                              setDraftTargets((prev) => ({
                                ...prev,
                                [subj.id]: Math.min(100, Math.max(50, val)),
                              }));
                            }
                          }}
                          className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-center text-xs font-mono font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleTargetSave(subj.id, activeTarget)}
                          disabled={!hasUnsavedDraft && savedNoticeId !== subj.id}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            savedNoticeId === subj.id
                              ? 'bg-emerald-600 text-white'
                              : hasUnsavedDraft
                              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                              : 'bg-slate-100 text-slate-400 cursor-default'
                          }`}
                        >
                          {savedNoticeId === subj.id ? (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Saved
                            </span>
                          ) : (
                            'Save Goal'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Quick Actions */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500">Log next session:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickMark(subj.id, 'present')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>+1 Present</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickMark(subj.id, 'absent')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>+1 Absent</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
