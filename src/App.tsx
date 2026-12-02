import { useState } from 'react';
import { AttendanceGoalsView } from './components/AttendanceGoalsView';
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';
import { DashboardView } from './components/DashboardView';
import { QuickMarkModal } from './components/QuickMarkModal';
import { RecordsView } from './components/RecordsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SubjectsView } from './components/SubjectsView';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_PROFILE,
  INITIAL_ACTIVITIES,
  INITIAL_RECORDS,
  INITIAL_SUBJECTS,
  STORAGE_KEYS,
} from './data/initialData';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import {
  ActivityItem,
  AttendanceRecord,
  AttendanceStatus,
  NavTab,
  SessionType,
  StudentProfile,
  Subject,
} from './types/attendance';
import { getTodayIsoDate } from './utils/attendanceCalculations';

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [quickMarkOpen, setQuickMarkOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [profile, setProfile] = useLocalStorageState<StudentProfile>(
    STORAGE_KEYS.profile,
    DEFAULT_PROFILE
  );
  const [subjects, setSubjects] = useLocalStorageState<Subject[]>(
    STORAGE_KEYS.subjects,
    INITIAL_SUBJECTS
  );
  const [records, setRecords] = useLocalStorageState<AttendanceRecord[]>(
    STORAGE_KEYS.records,
    INITIAL_RECORDS
  );
  const [activities, setActivities] = useLocalStorageState<ActivityItem[]>(
    STORAGE_KEYS.activities,
    INITIAL_ACTIVITIES
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const pushActivity = (entry: Omit<ActivityItem, 'id' | 'timestamp'>) => {
    const newItem: ActivityItem = {
      ...entry,
      id: generateId('act'),
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [newItem, ...prev].slice(0, 40));
  };

  const handleRecordAttendance = (payload: {
    subjectId: string;
    date: string;
    status: AttendanceStatus;
    sessionType: SessionType;
    note: string;
  }) => {
    const subj = subjects.find((s) => s.id === payload.subjectId);
    if (!subj) return;

    const newRecord: AttendanceRecord = {
      id: generateId('rec'),
      subjectId: payload.subjectId,
      date: payload.date,
      status: payload.status,
      sessionType: payload.sessionType,
      note: payload.note || undefined,
      createdAt: new Date().toISOString(),
    };

    setRecords((prev) => [newRecord, ...prev]);
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === payload.subjectId
          ? {
              ...s,
              attended: s.attended + (payload.status === 'present' ? 1 : 0),
              total: s.total + 1,
            }
          : s
      )
    );

    pushActivity({
      type: payload.status === 'present' ? 'attendance_present' : 'attendance_absent',
      title: payload.status === 'present' ? 'Marked Present' : 'Marked Absent',
      description: `${subj.code} ${payload.sessionType}${
        payload.note ? ` · ${payload.note}` : ''
      }`,
      subjectName: subj.name,
    });

    showToast(
      `Marked ${payload.status === 'present' ? 'Present' : 'Absent'} for ${subj.code}`
    );
  };

  const handleQuickMark = (subjectId: string, status: AttendanceStatus) => {
    handleRecordAttendance({
      subjectId,
      date: getTodayIsoDate(),
      status,
      sessionType: 'Lecture',
      note: '',
    });
  };

  const handleUpdateTarget = (subjectId: string, newTarget: number) => {
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return;
    setSubjects((prev) =>
      prev.map((s) => (s.id === subjectId ? { ...s, targetGoal: newTarget } : s))
    );
    pushActivity({
      type: 'goal_updated',
      title: 'Attendance Goal Updated',
      description: `Target set to ${newTarget}% for ${subj.code}`,
      subjectName: subj.name,
    });
    showToast(`Updated ${subj.code} target goal to ${newTarget}%`);
  };

  const handleAddSubject = (subjectData: Omit<Subject, 'id'>) => {
    const newSubj: Subject = {
      ...subjectData,
      id: generateId('subj'),
    };
    setSubjects((prev) => [...prev, newSubj]);
    pushActivity({
      type: 'subject_added',
      title: 'Subject Added',
      description: `${newSubj.code} · Target ${newSubj.targetGoal}%`,
      subjectName: newSubj.name,
    });
    showToast(`Added ${newSubj.code} — ${newSubj.name}`);
  };

  const handleUpdateSubject = (id: string, updates: Omit<Subject, 'id'>) => {
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...updates, id } : s)));
    pushActivity({
      type: 'subject_updated',
      title: 'Subject Updated',
      description: `${updates.code} · ${updates.attended}/${updates.total} classes`,
      subjectName: updates.name,
    });
    showToast(`Saved changes for ${updates.code}`);
  };

  const handleDeleteSubject = (id: string) => {
    const subj = subjects.find((s) => s.id === id);
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setRecords((prev) => prev.filter((r) => r.subjectId !== id));
    if (subj) {
      pushActivity({
        type: 'subject_deleted',
        title: 'Subject Removed',
        description: `${subj.code} removed from active subjects`,
        subjectName: subj.name,
      });
      showToast(`Removed ${subj.code}`);
    }
  };

  const handleToggleRecordStatus = (recordId: string) => {
    const target = records.find((r) => r.id === recordId);
    if (!target) return;
    const nextStatus: AttendanceStatus =
      target.status === 'present' ? 'absent' : 'present';
    const delta = nextStatus === 'present' ? 1 : -1;

    setRecords((prev) =>
      prev.map((r) => (r.id === recordId ? { ...r, status: nextStatus } : r))
    );
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === target.subjectId
          ? { ...s, attended: Math.max(0, Math.min(s.total, s.attended + delta)) }
          : s
      )
    );

    const subj = subjects.find((s) => s.id === target.subjectId);
    pushActivity({
      type: nextStatus === 'present' ? 'attendance_present' : 'attendance_absent',
      title: `Updated to ${nextStatus === 'present' ? 'Present' : 'Absent'}`,
      description: `${subj?.code ?? 'Subject'} on ${target.date}`,
      subjectName: subj?.name,
    });
    showToast(
      `Changed record to ${nextStatus === 'present' ? 'Present' : 'Absent'}`
    );
  };

  const handleDeleteRecord = (recordId: string) => {
    const target = records.find((r) => r.id === recordId);
    if (!target) return;
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== target.subjectId) return s;
        const nextTotal = Math.max(0, s.total - 1);
        const nextAttended = Math.max(
          0,
          Math.min(nextTotal, s.attended - (target.status === 'present' ? 1 : 0))
        );
        return { ...s, attended: nextAttended, total: nextTotal };
      })
    );
    const subj = subjects.find((s) => s.id === target.subjectId);
    pushActivity({
      type: 'record_deleted',
      title: 'Record Deleted',
      description: `Removed ${target.status} entry for ${subj?.code ?? 'subject'} (${target.date})`,
      subjectName: subj?.name,
    });
    showToast('Attendance record removed');
  };

  const handleSaveProfile = (nextProfile: StudentProfile) => {
    setProfile(nextProfile);
    pushActivity({
      type: 'profile_updated',
      title: 'Profile Updated',
      description: `${nextProfile.name} · ${nextProfile.usn}`,
    });
  };

  const handleImportBackup = (data: {
    profile: StudentProfile;
    subjects: Subject[];
    records: AttendanceRecord[];
    activities: ActivityItem[];
  }) => {
    setProfile(data.profile);
    setSubjects(data.subjects);
    setRecords(data.records);
    setActivities(data.activities);
    showToast('Backup restored to Local Storage');
  };

  const handleResetSampleData = () => {
    setProfile(DEFAULT_PROFILE);
    setSubjects(INITIAL_SUBJECTS);
    setRecords(INITIAL_RECORDS);
    setActivities(INITIAL_ACTIVITIES);
    showToast('Sample semester data restored');
  };

  const handleClearAllData = () => {
    setSubjects([]);
    setRecords([]);
    setActivities([]);
    showToast('All attendance data cleared');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={profile}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          profile={profile}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenQuickMark={() => setQuickMarkOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              subjects={subjects}
              activities={activities}
              onQuickMark={handleQuickMark}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'goals' && (
            <AttendanceGoalsView
              subjects={subjects}
              onUpdateTarget={handleUpdateTarget}
              onQuickMark={handleQuickMark}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              defaultThreshold={profile.defaultThreshold}
              onAddSubject={handleAddSubject}
              onUpdateSubject={handleUpdateSubject}
              onDeleteSubject={handleDeleteSubject}
              onQuickMark={handleQuickMark}
            />
          )}

          {activeTab === 'records' && (
            <RecordsView
              subjects={subjects}
              records={records}
              onOpenQuickMark={() => setQuickMarkOpen(true)}
              onToggleRecordStatus={handleToggleRecordStatus}
              onDeleteRecord={handleDeleteRecord}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView subjects={subjects} records={records} />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              subjects={subjects}
              records={records}
              onAddRecord={handleRecordAttendance}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView profile={profile} subjects={subjects} records={records} />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              subjects={subjects}
              records={records}
              activities={activities}
              onSaveProfile={handleSaveProfile}
              onImportBackup={handleImportBackup}
              onResetSampleData={handleResetSampleData}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>
      </div>

      <QuickMarkModal
        isOpen={quickMarkOpen}
        subjects={subjects}
        onClose={() => setQuickMarkOpen(false)}
        onSubmit={handleRecordAttendance}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
