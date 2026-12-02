export type AttendanceStatus = 'present' | 'absent';

export type SessionType = 'Lecture' | 'Lab' | 'Tutorial';

export type NavTab =
  | 'dashboard'
  | 'goals'
  | 'subjects'
  | 'records'
  | 'analytics'
  | 'calendar'
  | 'reports'
  | 'settings';

export interface Subject {
  id: string;
  code: string;
  name: string;
  faculty: string;
  credits: number;
  attended: number;
  total: number;
  targetGoal: number;
  color: string;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  sessionType: SessionType;
  note?: string;
  createdAt: string; // ISO timestamp
}

export type ActivityType =
  | 'attendance_present'
  | 'attendance_absent'
  | 'goal_updated'
  | 'subject_added'
  | 'subject_updated'
  | 'subject_deleted'
  | 'record_deleted'
  | 'profile_updated';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  subjectName?: string;
  timestamp: string; // ISO timestamp
}

export interface StudentProfile {
  name: string;
  usn: string;
  course: string;
  section: string;
  university: string;
  semester: string;
  defaultThreshold: number;
}

export interface GoalMetrics {
  currentPercent: number;
  targetPercent: number;
  progressRatio: number; // 0 to 100
  isMet: boolean;
  classesNeeded: number;
  classesCanMiss: number;
  impossibleExact100: boolean;
  status: 'exceeding' | 'ontrack' | 'attention' | 'critical';
  gapPercent: number;
}

export interface MotivationalFeedback {
  headline: string;
  message: string;
  tone: 'excellent' | 'good' | 'warning' | 'critical';
}
