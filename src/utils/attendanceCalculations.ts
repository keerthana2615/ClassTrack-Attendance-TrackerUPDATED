import {
  AttendanceRecord,
  GoalMetrics,
  MotivationalFeedback,
  StudentProfile,
  Subject,
} from '../types/attendance';

export function calculatePercentage(attended: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((attended / total) * 1000) / 10;
}

export function calculateGoalMetrics(
  attended: number,
  total: number,
  targetPercent: number
): GoalMetrics {
  const clampedTarget = Math.min(100, Math.max(1, targetPercent));
  const currentPercent = calculatePercentage(attended, total);
  const progressRatio =
    clampedTarget > 0 ? Math.min(100, Math.round((currentPercent / clampedTarget) * 1000) / 10) : 100;
  const gapPercent = Math.round((currentPercent - clampedTarget) * 10) / 10;

  if (total === 0) {
    return {
      currentPercent: 0,
      targetPercent: clampedTarget,
      progressRatio: 0,
      isMet: false,
      classesNeeded: 1,
      classesCanMiss: 0,
      impossibleExact100: false,
      status: 'attention',
      gapPercent: -clampedTarget,
    };
  }

  const isMet = currentPercent >= clampedTarget;
  let classesNeeded = 0;
  let classesCanMiss = 0;
  let impossibleExact100 = false;

  if (!isMet) {
    if (clampedTarget >= 100) {
      if (attended < total) {
        impossibleExact100 = true;
        classesNeeded = 0;
      }
    } else {
      // Solve (attended + x) / (total + x) >= target / 100
      // 100 * attended + 100x >= target * total + target * x
      // x * (100 - target) >= target * total - 100 * attended
      const numerator = clampedTarget * total - 100 * attended;
      const denominator = 100 - clampedTarget;
      classesNeeded = Math.max(0, Math.ceil(numerator / denominator));
    }
  } else {
    // Solve attended / (total + y) >= target / 100
    // 100 * attended / target - total >= y
    const maxTotalAllowed = Math.floor((100 * attended) / clampedTarget);
    classesCanMiss = Math.max(0, maxTotalAllowed - total);
  }

  let status: GoalMetrics['status'] = 'ontrack';
  if (currentPercent >= clampedTarget + 5) {
    status = 'exceeding';
  } else if (isMet) {
    status = 'ontrack';
  } else if (currentPercent >= clampedTarget - 8) {
    status = 'attention';
  } else {
    status = 'critical';
  }

  return {
    currentPercent,
    targetPercent: clampedTarget,
    progressRatio,
    isMet,
    classesNeeded,
    classesCanMiss,
    impossibleExact100,
    status,
    gapPercent,
  };
}

export function getMotivationalMessage(
  overallPercent: number,
  subjects: Subject[]
): MotivationalFeedback {
  if (subjects.length === 0) {
    return {
      headline: 'Ready to track your semester',
      message: 'Add your B.Tech AIML subjects to set personal attendance goals and monitor daily progress.',
      tone: 'good',
    };
  }

  const totalConducted = subjects.reduce((sum, s) => sum + s.total, 0);
  if (totalConducted === 0) {
    return {
      headline: 'Start logging your classes',
      message: 'Mark your first lecture or lab session to unlock live attendance insights and goal tracking.',
      tone: 'good',
    };
  }

  const subjectsBelowGoal = subjects.filter(
    (s) => calculatePercentage(s.attended, s.total) < s.targetGoal
  );
  const subjectsMeetingGoal = subjects.length - subjectsBelowGoal.length;

  if (overallPercent >= 90 && subjectsBelowGoal.length === 0) {
    return {
      headline: 'Outstanding consistency across every course',
      message: `You are maintaining ${overallPercent.toFixed(1)}% overall attendance and hitting all ${subjects.length} subject targets. Keep this steady momentum going.`,
      tone: 'excellent',
    };
  }

  if (overallPercent >= 80 && subjectsBelowGoal.length <= 1) {
    return {
      headline: 'Strong academic rhythm this semester',
      message:
        subjectsBelowGoal.length === 0
          ? `All ${subjects.length} subjects are above your personal targets with ${overallPercent.toFixed(1)}% overall attendance.`
          : `${subjectsMeetingGoal} of ${subjects.length} subjects are on target. Just a couple of focused sessions in ${subjectsBelowGoal[0].code} will lock in a clean sweep.`,
      tone: 'excellent',
    };
  }

  if (overallPercent >= 75) {
    return {
      headline: 'Steady progress — stay consistent',
      message:
        subjectsBelowGoal.length > 0
          ? `Your overall attendance is ${overallPercent.toFixed(1)}%, above the 75% university requirement. Focus on ${subjectsBelowGoal
              .slice(0, 2)
              .map((s) => s.code)
              .join(' and ')} to reach your personal goals.`
          : `You are comfortably above the 75% benchmark at ${overallPercent.toFixed(1)}%. Keep attending regularly to build a safe buffer.`,
      tone: 'good',
    };
  }

  if (overallPercent >= 65) {
    return {
      headline: 'Within reach — time for a focused streak',
      message: `Your overall attendance is ${overallPercent.toFixed(1)}%. Attending your upcoming classes consistently will quickly bring your average back above 75%.`,
      tone: 'warning',
    };
  }

  return {
    headline: 'Priority recovery needed',
    message: `Attendance has dipped to ${overallPercent.toFixed(1)}%. Check the Attendance Goals tab for the exact number of consecutive classes needed in each subject to recover eligibility.`,
    tone: 'critical',
  };
}

export function getSubjectMotivation(metrics: GoalMetrics, subjectCode: string): string {
  if (metrics.impossibleExact100) {
    return `100% is unreachable after a missed session in ${subjectCode}. Adjust your target to 90%–95% for an achievable goal.`;
  }
  if (metrics.status === 'exceeding') {
    return `Great discipline in ${subjectCode} — you have a safe cushion of ${metrics.classesCanMiss} ${
      metrics.classesCanMiss === 1 ? 'class' : 'classes'
    } above your ${metrics.targetPercent}% target.`;
  }
  if (metrics.status === 'ontrack') {
    return metrics.classesCanMiss > 0
      ? `Right on target! You can afford ${metrics.classesCanMiss} ${
          metrics.classesCanMiss === 1 ? 'absence' : 'absences'
        } while holding ${metrics.targetPercent}%.`
      : `Right on the ${metrics.targetPercent}% mark — attend your next class to build a safety buffer.`;
  }
  if (metrics.status === 'attention') {
    return `Almost there! Attend the next ${metrics.classesNeeded} consecutive ${
      metrics.classesNeeded === 1 ? 'class' : 'classes'
    } to reach ${metrics.targetPercent}%.`;
  }
  return `Needs focus: attend ${metrics.classesNeeded} consecutive ${
    metrics.classesNeeded === 1 ? 'class' : 'classes'
  } without missing to hit ${metrics.targetPercent}%.`;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function exportAttendanceCsv(
  profile: StudentProfile,
  subjects: Subject[],
  records: AttendanceRecord[]
): void {
  const lines: string[] = [];
  lines.push(`ClassTrack Attendance Report`);
  lines.push(`Student Name,${escapeCsv(profile.name)}`);
  lines.push(`USN,${escapeCsv(profile.usn)}`);
  lines.push(`Course & Section,${escapeCsv(`${profile.course} - ${profile.section}`)}`);
  lines.push(`University,${escapeCsv(profile.university)}`);
  lines.push(`Generated On,${escapeCsv(new Date().toLocaleDateString('en-IN'))}`);
  lines.push('');
  lines.push(
    'Subject Code,Subject Name,Faculty,Credits,Attended,Conducted,Current %,Target Goal %,Additional Classes Needed,Safe Buffer Classes,Status'
  );

  for (const s of subjects) {
    const gm = calculateGoalMetrics(s.attended, s.total, s.targetGoal);
    const statusLabel = gm.isMet ? 'On Target' : 'Below Target';
    lines.push(
      [
        escapeCsv(s.code),
        escapeCsv(s.name),
        escapeCsv(s.faculty),
        s.credits,
        s.attended,
        s.total,
        `${gm.currentPercent.toFixed(1)}%`,
        `${gm.targetPercent}%`,
        gm.classesNeeded,
        gm.classesCanMiss,
        statusLabel,
      ].join(',')
    );
  }

  lines.push('');
  lines.push('Recent Attendance Log');
  lines.push('Date,Subject Code,Subject Name,Session Type,Status,Note');
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  for (const r of records) {
    const subj = subjectMap.get(r.subjectId);
    lines.push(
      [
        escapeCsv(r.date),
        escapeCsv(subj?.code ?? 'N/A'),
        escapeCsv(subj?.name ?? 'Removed Subject'),
        escapeCsv(r.sessionType),
        escapeCsv(r.status === 'present' ? 'Present' : 'Absent'),
        escapeCsv(r.note ?? ''),
      ].join(',')
    );
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ClassTrack_Attendance_${profile.usn}_${getTodayIsoDate()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
