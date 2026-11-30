import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ALL_180_DAYS } from '../data/syllabus';
import { DSA_TOTAL_PLANNED_HOURS } from '../data/dsaSyllabus';
import { AZURE_TOTAL_PLANNED_HOURS } from '../data/azureSyllabus';
import { TrackDayPickerModal } from './TrackDayPickerModal';
import { UI_ARTWORK } from './BrandAssets';
import { DAILY_PREPARATION_START_ISO_IST, getDayLockStatus, MAIN_TRACK_MAX_DAYS } from '../utils/dailyLock';
import { OWNER_RELAUNCH_START_ISO_IST } from '../utils/relaunch';
import {
  OverallProgressBar,
  CompletionTrajectoryChart,
  StudyHoursChart,
  WeeklyProgressChart,
  AssessmentPerformanceChart
} from './Charts';
import {
  CalendarCheck,
  ChevronRight,
  ArrowRight,
  Layers,
  Code2,
  Cloud,
  Target,
  CheckCircle2,
  Hourglass,
  XCircle,
  Calendar,
  Clock,
  Trophy,
  CalendarDays
} from 'lucide-react';

export const HomeDashboard: React.FC = () => {
  const {
    state,
    userRole,
    nowTimestamp,
    currentDayNumber,
    currentDaySchedule,
    isDayUnlocked,
    getDayStatus,
    getDayTaskCompletion,
    getTrackDayStatus,
    setSelectedDayNumber,
    setCurrentPage,
    isSaturdayToday
  } = useApp();

  const [pickerDayNumber, setPickerDayNumber] = useState<number | null>(null);
  const [showAll180Boxes, setShowAll180Boxes] = useState(false);

  const resumeDay = state.lastActiveDayNumber || currentDayNumber || 1;
  const resumeSchedule = ALL_180_DAYS[resumeDay - 1] || ALL_180_DAYS[0];
  const isResumeUnlocked = isDayUnlocked(resumeDay);
  const resumeLockStatus = getDayLockStatus(
    resumeDay,
    nowTimestamp,
    MAIN_TRACK_MAX_DAYS,
    userRole === 'owner' ? OWNER_RELAUNCH_START_ISO_IST : DAILY_PREPARATION_START_ISO_IST
  );

  // Main Plan metric counts
  let completedDaysCount = 0;
  let inProgressDaysCount = 0;
  let incompleteDaysCount = 0;

  for (let d = 1; d <= 180; d++) {
    const status = getDayStatus(d);
    if (status === 'completed') completedDaysCount++;
    else if (status === 'in-progress') inProgressDaysCount++;
    else if (status === 'incomplete') incompleteDaysCount++;
  }

  const remainingDaysCount = 180 - completedDaysCount;
  const overallPercentage = Math.round((completedDaysCount / 180) * 100);

  const totalActualSeconds = Object.values(state.studyTimeSeconds).reduce((a, b) => a + b, 0);
  const actualHoursFormatted = (totalActualSeconds / 3600).toFixed(1);
  const totalPlannedHours = 745;

  const dsaSummary = useMemo(() => {
    let completed = 0;
    for (let d = 1; d <= 100; d++) {
      if (getTrackDayStatus('dsa', d) === 'completed') completed++;
    }
    const secs = Object.values(state.dsaProgress?.studyTimeSeconds || {}).reduce((a, b) => a + b, 0);
    return {
      completed,
      pct: Math.round((completed / 100) * 100),
      hours: (secs / 3600).toFixed(1),
      activeDay: state.dsaProgress?.lastActiveDayNumber || 1
    };
  }, [getTrackDayStatus, state.dsaProgress]);

  const azureSummary = useMemo(() => {
    let completed = 0;
    for (let d = 1; d <= 100; d++) {
      if (getTrackDayStatus('azure', d) === 'completed') completed++;
    }
    const secs = Object.values(state.azureProgress?.studyTimeSeconds || {}).reduce((a, b) => a + b, 0);
    return {
      completed,
      pct: Math.round((completed / 100) * 100),
      hours: (secs / 3600).toFixed(1),
      activeDay: state.azureProgress?.lastActiveDayNumber || 1
    };
  }, [getTrackDayStatus, state.azureProgress]);

  const submittedAssessments = Object.values(state.assessmentSubmissions).length;
  const passedAssessments = Object.values(state.assessmentSubmissions).filter(s => s.passed).length;

  const visibleBoxes = showAll180Boxes ? ALL_180_DAYS : ALL_180_DAYS.slice(0, 18);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Saturday Assessment Callout Banner */}
      {isSaturdayToday && (
        <div className="relative overflow-hidden p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#23201E] via-[#2B2521] to-[#1D1B1A] text-[#F3EFE6] border border-[#45352B] shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="pointer-events-none absolute right-0 inset-y-0 w-72 opacity-25 hidden md:block">
            <img src={UI_ARTWORK.sunsetHeader} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#E7826D]/20 border border-[#E7826D]/40 text-[#E7826D] flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-white">
                TODAY IS YOUR WEEKLY ASSESSMENT DAY!
              </h2>
              <p className="text-xs text-[#D6CEC2]">
                Saturday assessment is mandatory (3 hours). Test your mastery of Week {currentDaySchedule.weekNumber} topics.
              </p>
            </div>
          </div>
          <button
            onClick={() => setCurrentPage('weekly_assessments')}
            className="relative z-10 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F4977E] to-[#E7826D] hover:opacity-95 text-[#1D1B1A] text-xs font-extrabold shrink-0 cursor-pointer shadow-sm transition-all flex items-center gap-2 justify-center uppercase tracking-wide"
          >
            <span>Start Weekly Assessment</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Preparation Position Hero Card */}
      <div className="relative overflow-hidden rounded-2xl bg-white border border-[#E5D8CA] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <div className="space-y-1 max-w-xl z-10">
          <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#D66F5A]">
            <span>Active Preparation Position</span>
            <span>•</span>
            <span>Main Plan Day {resumeDay} of 180</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#292929] leading-tight">
            {resumeSchedule.topic}
          </h2>
          <p className="text-xs text-[#5A5650] leading-relaxed">
            {isResumeUnlocked
              ? resumeSchedule.practicalTask
              : `Module ${resumeSchedule.moduleNumber}: ${resumeSchedule.moduleTitle} · Scheduled to unlock ${resumeLockStatus.unlockLabelIst}.`}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 z-10">
          <div className="hidden lg:block w-52 h-20 rounded-xl overflow-hidden border border-[#EFE5D8] bg-[#FDF9F5]">
            <img src={UI_ARTWORK.heroStudyDesk} alt="" className="w-full h-full object-cover" />
          </div>
          <button
            onClick={() => {
              setSelectedDayNumber(resumeDay);
              setCurrentPage('today_work');
            }}
            className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-[#D5674E] to-[#E7826D] hover:opacity-95 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all uppercase tracking-wide"
          >
            <span>
              {isResumeUnlocked
                ? `Continue Preparation (Day ${resumeDay})`
                : `Explore Main Plan (Day ${resumeDay})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Section Title: DAYS OF PREPARATION */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2 pb-1">
        <div className="scenic-heading-surface px-4 py-2.5 flex items-start gap-3 w-fit max-w-full">
          <div className="w-9 h-9 rounded-full bg-[#FDF0EB] border border-[#F3C8B2] text-[#D66F5A] flex items-center justify-center shrink-0 mt-0.5">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#292929] tracking-tight leading-none">
              DAYS OF PREPARATION
            </h1>
            <p className="text-xs text-[#5A5650] mt-1">
              Three independent preparation tracks · Progress updates strictly on verified completion.
            </p>
          </div>
        </div>
        <div className="scenic-pill-surface px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-mono text-[#5A5650] w-fit max-w-full">
          <Calendar className="w-3.5 h-3.5 text-[#D66F5A] shrink-0" />
          <span>Main: 23 Nov 2026 – 21 May 2027 · DSA &amp; Azure: 23 Nov 2026 – 02 Mar 2027</span>
        </div>
      </div>

      {/* THREE INDEPENDENT TRACK CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Track 1: MAIN PLAN */}
        <div className="relative overflow-hidden bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3 relative z-10">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FDF0EB] border border-[#F3C8B2] text-[#D66F5A] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#292929] tracking-tight">
                    MAIN PLAN — 180 DAYS
                  </h3>
                  <p className="text-[11px] text-[#736E65]">AI / ML / Generative AI / RAG</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[#FDF0EB] text-[#D66F5A] border border-[#F3C8B2]">
                {overallPercentage}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-[#FAF8F5] border border-[#E7E0D5] rounded-xl p-2.5">
              <div>
                <span className="text-[10px] text-[#736E65] block">Days Done</span>
                <span className="font-mono text-xs font-bold text-[#292929]">{completedDaysCount}/180</span>
              </div>
              <div>
                <span className="text-[10px] text-[#736E65] block">Active Day</span>
                <span className="font-mono text-xs font-bold text-[#D66F5A]">D{resumeDay}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#736E65] block">Hours</span>
                <span className="font-mono text-xs font-bold text-[#292929]">{actualHoursFormatted}h</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedDayNumber(resumeDay);
              setCurrentPage('today_work');
            }}
            className="relative z-10 w-full py-2.5 px-4 rounded-xl bg-[#262524] hover:bg-[#3A3836] text-[#F3EFE6] text-xs font-bold flex items-center justify-between cursor-pointer transition-colors uppercase tracking-wide"
          >
            <span>Open Main Plan</span>
            <ChevronRight className="w-4 h-4 text-[#E7826D]" />
          </button>
        </div>

        {/* Track 2: DSA IN C++ */}
        <div className="relative overflow-hidden bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3 relative z-10">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FDF0EB] border border-[#F3C8B2] text-[#D66F5A] flex items-center justify-center shrink-0">
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#292929] tracking-tight">
                    DSA IN C++ — 100 DAYS
                  </h3>
                  <p className="text-[11px] text-[#736E65]">90m Mon–Fri · 2h Sat–Sun Revision</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[#FDF0EB] text-[#D66F5A] border border-[#F3C8B2]">
                {dsaSummary.pct}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-[#FAF8F5] border border-[#E7E0D5] rounded-xl p-2.5">
              <div>
                <span className="text-[10px] text-[#736E65] block">Days Done</span>
                <span className="font-mono text-xs font-bold text-[#292929]">{dsaSummary.completed}/100</span>
              </div>
              <div>
                <span className="text-[10px] text-[#736E65] block">Active Day</span>
                <span className="font-mono text-xs font-bold text-[#D66F5A]">D{dsaSummary.activeDay}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#736E65] block">Hours</span>
                <span className="font-mono text-xs font-bold text-[#292929]">
                  {dsaSummary.hours}h/{DSA_TOTAL_PLANNED_HOURS}h
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setCurrentPage('dsa_track')}
            className="relative z-10 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D5674E] to-[#E7826D] hover:opacity-95 text-white text-xs font-bold flex items-center justify-between cursor-pointer transition-all uppercase tracking-wide shadow-sm"
          >
            <span>Open DSA in C++ Track</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Track 3: AZURE */}
        <div className="relative overflow-hidden bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3 relative z-10">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FDF0EB] border border-[#F3C8B2] text-[#D66F5A] flex items-center justify-center shrink-0">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#292929] tracking-tight">
                    AZURE — 100 DAYS
                  </h3>
                  <p className="text-[11px] text-[#736E65]">AZ-900 / DP-900 / AI-102 · 1h Daily</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[#FDF0EB] text-[#D66F5A] border border-[#F3C8B2]">
                {azureSummary.pct}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-[#FAF8F5] border border-[#E7E0D5] rounded-xl p-2.5">
              <div>
                <span className="text-[10px] text-[#736E65] block">Days Done</span>
                <span className="font-mono text-xs font-bold text-[#292929]">{azureSummary.completed}/100</span>
              </div>
              <div>
                <span className="text-[10px] text-[#736E65] block">Active Day</span>
                <span className="font-mono text-xs font-bold text-[#D66F5A]">D{azureSummary.activeDay}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#736E65] block">Hours</span>
                <span className="font-mono text-xs font-bold text-[#292929]">
                  {azureSummary.hours}h/{AZURE_TOTAL_PLANNED_HOURS}h
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setCurrentPage('azure_track')}
            className="relative z-10 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D5674E] to-[#E7826D] hover:opacity-95 text-white text-xs font-bold flex items-center justify-between cursor-pointer transition-all uppercase tracking-wide shadow-sm"
          >
            <span>Open Azure Track</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 7-CARD KPI STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-[#FDF0EB] text-[#D66F5A] flex items-center justify-center shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#736E65] block">Main Progress</span>
            <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {overallPercentage}%
            </span>
            <span className="text-[10px] text-[#9B968D] block">180 total days</span>
          </div>
        </div>

        <div className="bg-[#F4FBF6] border border-[#BBF7D0] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#15803D] block">Completed</span>
            <span className="text-xl font-extrabold font-mono text-[#15803D] tabular-nums block leading-tight">
              {completedDaysCount}
            </span>
            <span className="text-[10px] text-[#4E7A5B] block">All tasks verified</span>
          </div>
        </div>

        <div className="bg-[#FFF9F2] border border-[#FED7AA] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center shrink-0">
            <Hourglass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#C2410C] block">In Progress</span>
            <span className="text-xl font-extrabold font-mono text-[#C2410C] tabular-nums block leading-tight">
              {inProgressDaysCount}
            </span>
            <span className="text-[10px] text-[#9A5B36] block">Partially checked</span>
          </div>
        </div>

        <div className="bg-[#FFF5F5] border border-[#FECACA] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center shrink-0">
            <XCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#B91C1C] block">Incomplete</span>
            <span className="text-xl font-extrabold font-mono text-[#B91C1C] tabular-nums block leading-tight">
              {incompleteDaysCount}
            </span>
            <span className="text-[10px] text-[#994B4B] block">Day passed pending</span>
          </div>
        </div>

        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-[#FDF0EB] text-[#D66F5A] flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#736E65] block">Remaining</span>
            <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {remainingDaysCount}
            </span>
            <span className="text-[10px] text-[#9B968D] block">Days ahead</span>
          </div>
        </div>

        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-[#FDF0EB] text-[#D66F5A] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#736E65] block">Main Time</span>
            <div className="flex items-baseline gap-1 leading-tight">
              <span className="text-lg font-extrabold font-mono text-[#292929] tabular-nums">
                {actualHoursFormatted}h
              </span>
              <span className="text-[10px] text-[#736E65] font-mono">/ {totalPlannedHours}h</span>
            </div>
            <span className="text-[10px] text-[#9B968D] block">Timer recorded</span>
          </div>
        </div>

        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#736E65] block">Assessments</span>
            <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {passedAssessments} / {submittedAssessments}
            </span>
            <span className="text-[10px] text-[#9B968D] block">Exams passed</span>
          </div>
        </div>
      </div>

      {/* Main Plan Progress Bar */}
      <OverallProgressBar />

      {/* 180 COMPACT DAY BOXES */}
      <div className="bg-white border border-[#E0DCD3] rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="flex items-start gap-2.5">
            <CalendarDays className="w-4 h-4 text-[#D66F5A] mt-0.5 shrink-0" />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[#292929]">
                180 Compact Day Boxes · Click Any Day to Choose Track
              </h2>
              <p className="text-xs text-[#5A5650]">
                Grey = Locked/Not Started · Terracotta = In Progress · Green = 100% Completed · Red = Overdue Incomplete
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1.5 text-[#5A5650]">
              <span className="w-3 h-3 rounded bg-[#EAE5DC] border border-[#D5D0C7]" />
              <span>Grey: Locked</span>
            </span>
            <span className="flex items-center gap-1.5 text-[#C2410C]">
              <span className="w-3 h-3 rounded bg-[#FED7AA] border border-[#E7826D]" />
              <span>Terracotta: In Progress</span>
            </span>
            <span className="flex items-center gap-1.5 text-[#15803D]">
              <span className="w-3 h-3 rounded bg-[#BBF7D0] border border-[#16A34A]" />
              <span>Green: Done</span>
            </span>
            <span className="flex items-center gap-1.5 text-[#B91C1C]">
              <span className="w-3 h-3 rounded bg-[#FECACA] border border-[#DC2626]" />
              <span>Red: Incomplete</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 lg:grid-cols-19 gap-1.5">
          {visibleBoxes.map(day => {
            const status = getDayStatus(day.dayNumber);
            const isCurrent = day.dayNumber === resumeDay;
            const { completed, total } = getDayTaskCompletion(day.dayNumber);

            let boxStyle = 'bg-[#FAF8F5] text-[#736E65] border-[#E0DCD3] hover:border-[#292929]';
            let dotColor = 'bg-[#C2BEB5]';

            if (status === 'completed') {
              boxStyle = 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC] font-bold';
              dotColor = 'bg-[#16A34A]';
            } else if (status === 'in-progress') {
              boxStyle = 'bg-[#FFEDD5] text-[#C2410C] border-[#E7826D] font-bold';
              dotColor = 'bg-[#E7826D]';
            } else if (status === 'incomplete') {
              boxStyle = 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5] font-bold';
              dotColor = 'bg-[#DC2626]';
            } else if (status === 'locked') {
              boxStyle = 'bg-[#F5F1EA] text-[#8E8980] border-[#E4DDD2]';
              dotColor = 'bg-[#C9C3B9]';
            }

            return (
              <button
                key={day.dayNumber}
                onClick={() => setPickerDayNumber(day.dayNumber)}
                className={`group relative py-1.5 px-1 rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer ${boxStyle} ${
                  isCurrent ? 'ring-2 ring-[#E7826D] ring-offset-1 ring-offset-white' : ''
                }`}
                title={`Day ${day.dayNumber} (${day.dateString}) — Click to choose Main, DSA, or Azure track`}
              >
                <span className="font-mono text-[11px] font-bold tabular-nums">D{day.dayNumber}</span>
                <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${dotColor}`} />

                <div className="hidden group-hover:block absolute bottom-full mb-1 z-30 w-44 p-2 bg-[#292929] text-[#F3EFE6] rounded-lg text-left shadow-lg pointer-events-none">
                  <div className="text-[10px] font-bold">Day {day.dayNumber} · {day.dayOfWeek.slice(0, 3)}</div>
                  <div className="text-[9px] text-[#E0DCD3] truncate">{day.topic}</div>
                  <div className="text-[9px] text-[#A8A49C] mt-1 flex justify-between">
                    <span>{day.dateString}</span>
                    <span className="font-mono">{completed}/{total} tasks</span>
                  </div>
                </div>
              </button>
            );
          })}

          {!showAll180Boxes && (
            <button
              type="button"
              onClick={() => setShowAll180Boxes(true)}
              className="py-1.5 px-1 rounded-lg border border-[#D8D0C5] bg-white hover:bg-[#FAF8F5] text-[#292929] font-mono text-xs font-extrabold flex items-center justify-center cursor-pointer transition-colors"
              title="Expand all 180 day boxes"
            >
              •••
            </button>
          )}
        </div>

        {showAll180Boxes && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => setShowAll180Boxes(false)}
              className="text-xs font-semibold text-[#D66F5A] hover:underline cursor-pointer"
            >
              Collapse to Days 1–18
            </button>
          </div>
        )}
      </div>

      {/* 4-COLUMN ANALYTICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <CompletionTrajectoryChart />
        <StudyHoursChart />
        <WeeklyProgressChart />
        <AssessmentPerformanceChart />
      </div>

      {/* Day Click Track Selector Modal */}
      <TrackDayPickerModal dayNumber={pickerDayNumber} onClose={() => setPickerDayNumber(null)} />
    </div>
  );
};
