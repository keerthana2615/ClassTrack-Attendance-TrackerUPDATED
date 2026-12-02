import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import {
  ActivityItem,
  AttendanceRecord,
  StudentProfile,
  Subject,
} from '../types/attendance';

interface SettingsViewProps {
  profile: StudentProfile;
  subjects: Subject[];
  records: AttendanceRecord[];
  activities: ActivityItem[];
  onSaveProfile: (profile: StudentProfile) => void;
  onImportBackup: (data: {
    profile: StudentProfile;
    subjects: Subject[];
    records: AttendanceRecord[];
    activities: ActivityItem[];
  }) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  subjects,
  records,
  activities,
  onSaveProfile,
  onImportBackup,
  onResetSampleData,
  onClearAllData,
}) => {
  const [formState, setFormState] = useState<StudentProfile>(profile);
  const [savedBanner, setSavedBanner] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...formState,
      name: formState.name.trim() || profile.name,
      usn: formState.usn.trim().toUpperCase() || profile.usn,
      defaultThreshold: Math.min(100, Math.max(50, Number(formState.defaultThreshold) || 75)),
    });
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'ClassTrack',
      profile,
      subjects,
      records,
      activities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `classtrack_backup_${profile.usn}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'success', text: 'Backup JSON downloaded to your device.' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.subjects) || !Array.isArray(parsed.records)) {
          throw new Error('Invalid ClassTrack backup structure.');
        }
        onImportBackup({
          profile: parsed.profile ?? profile,
          subjects: parsed.subjects,
          records: parsed.records,
          activities: Array.isArray(parsed.activities) ? parsed.activities : [],
        });
        if (parsed.profile) setFormState(parsed.profile);
        setStatusMessage({ type: 'success', text: 'Backup restored successfully.' });
      } catch {
        setStatusMessage({
          type: 'error',
          text: 'Could not import file. Please select a valid ClassTrack JSON backup.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Student Profile Form */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Student Academic Profile</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Personal details displayed across reports and dashboard headers
            </p>
          </div>
          {savedBanner && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Profile saved
            </span>
          )}
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="st-name" className="block text-xs font-medium text-slate-700 mb-1">
                Student Name
              </label>
              <input
                id="st-name"
                type="text"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="st-usn" className="block text-xs font-medium text-slate-700 mb-1">
                USN / Registration Number
              </label>
              <input
                id="st-usn"
                type="text"
                value={formState.usn}
                onChange={(e) => setFormState({ ...formState, usn: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="st-course" className="block text-xs font-medium text-slate-700 mb-1">
                Course / Program
              </label>
              <input
                id="st-course"
                type="text"
                value={formState.course}
                onChange={(e) => setFormState({ ...formState, course: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="st-section" className="block text-xs font-medium text-slate-700 mb-1">
                Section
              </label>
              <input
                id="st-section"
                type="text"
                value={formState.section}
                onChange={(e) => setFormState({ ...formState, section: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="st-univ" className="block text-xs font-medium text-slate-700 mb-1">
                University
              </label>
              <input
                id="st-univ"
                type="text"
                value={formState.university}
                onChange={(e) => setFormState({ ...formState, university: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="st-sem" className="block text-xs font-medium text-slate-700 mb-1">
                Semester
              </label>
              <input
                id="st-sem"
                type="text"
                value={formState.semester}
                onChange={(e) => setFormState({ ...formState, semester: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="max-w-xs">
            <label htmlFor="st-thresh" className="block text-xs font-medium text-slate-700 mb-1">
              University Minimum Attendance Threshold (%)
            </label>
            <input
              id="st-thresh"
              type="number"
              min={50}
              max={100}
              value={formState.defaultThreshold}
              onChange={(e) =>
                setFormState({ ...formState, defaultThreshold: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-medium text-white hover:from-indigo-700 hover:to-violet-700"
            >
              Save Profile Settings
            </button>
          </div>
        </form>
      </section>

      {/* Local Storage Backup & Data Controls */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Local Storage &amp; Data Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All data is persisted automatically in your browser&apos;s Local Storage
          </p>
        </div>

        {statusMessage && (
          <div
            className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
              statusMessage.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-4 w-4" />
            <span>Import JSON Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restore Sample Data</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All Records</span>
          </button>
        </div>

        {confirmAction && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-800">
              {confirmAction === 'reset'
                ? 'Restore default B.Tech AIML sample subjects and records? Current edits will be replaced.'
                : 'Clear all subjects, records, and activity logs from Local Storage?'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (confirmAction === 'reset') {
                    onResetSampleData();
                    setStatusMessage({ type: 'success', text: 'Sample semester data restored.' });
                  } else {
                    onClearAllData();
                    setStatusMessage({ type: 'success', text: 'All attendance data cleared.' });
                  }
                  setConfirmAction(null);
                }}
                className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
