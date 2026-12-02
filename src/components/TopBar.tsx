import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { NavTab, StudentProfile } from '../types/attendance';

interface TopBarProps {
  activeTab: NavTab;
  profile: StudentProfile;
  onOpenMobileNav: () => void;
  onOpenQuickMark: () => void;
}

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: 'Dashboard',
  goals: 'Attendance Goals',
  subjects: 'Subject Management',
  records: 'Attendance Records',
  analytics: 'Attendance Analytics',
  calendar: 'Attendance Calendar',
  reports: 'Academic Reports',
  settings: 'Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  profile,
  onOpenMobileNav,
  onOpenQuickMark,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-slate-900 truncate">
            {TAB_TITLES[activeTab]}
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 truncate">
            {profile.course} · Section {profile.section} · {profile.university}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenQuickMark}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          <span>Mark Attendance</span>
        </button>
      </div>
    </header>
  );
};
