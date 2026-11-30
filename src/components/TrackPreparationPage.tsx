import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  DSA_100_DAYS,
  DSA_PLAN_OVERVIEW,
  DSA_PDF_URL,
  DSA_PDF_FILENAME,
  DSA_START_DATE,
  DSA_END_DATE,
  DSA_TOTAL_PLANNED_HOURS
} from '../data/dsaSyllabus';
import {
  AZURE_100_DAYS,
  AZURE_PLAN_OVERVIEW,
  AZURE_PDF_URL,
  AZURE_PDF_FILENAME,
  AZURE_START_DATE,
  AZURE_END_DATE,
  AZURE_TOTAL_PLANNED_HOURS
} from '../data/azureSyllabus';
import { DAILY_PREPARATION_START_ISO_IST, getDayLockStatus, SUB_TRACK_MAX_DAYS } from '../utils/dailyLock';
import { TrackDaySchedule } from '../types';
import { OWNER_RELAUNCH_START_ISO_IST } from '../utils/relaunch';
import {
  Code2,
  Cloud,
  Clock,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Play,
  Save,
  FileText,
  ExternalLink,
  Download,
  Award,
  Target,
  BookOpen,
  ShieldCheck,
  Calendar,
  ArrowLeft,
  Search,
  Lock,
  Sparkles,
  Hourglass,
  XCircle,
  Flag,
  Layers,
  Trophy,
  CalendarDays
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TrackPreparationPageProps {
  trackId: 'dsa' | 'azure';
}

export const TrackPreparationPage: React.FC<TrackPreparationPageProps> = ({ trackId }) => {
  const {
    state,
    userRole,
    nowTimestamp,
    currentTrackDayNumber,
    selectedDsaDay,
    setSelectedDsaDay,
    selectedAzureDay,
    setSelectedAzureDay,
    isTrackDayUnlocked,
    getTrackDayStatus,
    getTrackDayTaskCompletion,
    toggleTrackTaskCompletion,
    saveTrackDayNotes,
    saveTrackRevisionRecord,
    startTimer,
    activeTimer,
    setCurrentPage,
    openDailyAiResources
  } = useApp();

  const isDsa = trackId === 'dsa';
  const days: TrackDaySchedule[] = isDsa ? DSA_100_DAYS : AZURE_100_DAYS;
  const overview = isDsa ? DSA_PLAN_OVERVIEW : AZURE_PLAN_OVERVIEW;
  const pdfUrl = isDsa ? DSA_PDF_URL : AZURE_PDF_URL;
  const pdfFilename = isDsa ? DSA_PDF_FILENAME : AZURE_PDF_FILENAME;
  const startDate = isDsa ? DSA_START_DATE : AZURE_START_DATE;
  const endDate = isDsa ? DSA_END_DATE : AZURE_END_DATE;
  const totalPlannedHours = isDsa ? DSA_TOTAL_PLANNED_HOURS : AZURE_TOTAL_PLANNED_HOURS;

  const trackProgress = isDsa ? state.dsaProgress : state.azureProgress;
  const selectedDay = isDsa ? selectedDsaDay : selectedAzureDay;
  const setSelectedDay = isDsa ? setSelectedDsaDay : setSelectedAzureDay;

  const day = days[selectedDay - 1] || days[0];
  const isDayUnlocked = isTrackDayUnlocked(trackId, day.dayNumber);
  const weekFirstDay = Math.max(1, (day.weekNumber - 1) * 7 + 1);
  const isWeekUnlocked = isTrackDayUnlocked(trackId, weekFirstDay);
  const lockStatus = getDayLockStatus(
    day.dayNumber,
    nowTimestamp,
    SUB_TRACK_MAX_DAYS,
    userRole === 'owner' ? OWNER_RELAUNCH_START_ISO_IST : DAILY_PREPARATION_START_ISO_IST
  );
  const { completed, total, percentage } = getTrackDayTaskCompletion(trackId, day.dayNumber);
  const status = getTrackDayStatus(trackId, day.dayNumber);
  const isLockedDay = !isDayUnlocked;

  const [notesInput, setNotesInput] = useState(trackProgress.dayNotes[day.dayNumber] || '');
  const [notesSavedAlert, setNotesSavedAlert] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAll100Grid, setShowAll100Grid] = useState(false);

  const existingRevision = trackProgress.revisionRecords[day.weekNumber];
  const [revScore, setRevScore] = useState<string>(
    existingRevision?.score !== undefined ? String(existingRevision.score) : ''
  );
  const [revMaxScore, setRevMaxScore] = useState<string>(
    existingRevision?.maxScore !== undefined ? String(existingRevision.maxScore) : '100'
  );
  const [revNotes, setRevNotes] = useState<string>(existingRevision?.notes || '');
  const [revPassed, setRevPassed] = useState<boolean>(existingRevision?.passed ?? true);
  const [revSavedAlert, setRevSavedAlert] = useState(false);

  useEffect(() => {
    setNotesInput(trackProgress.dayNotes[day.dayNumber] || '');
  }, [day.dayNumber, trackProgress.dayNotes]);

  useEffect(() => {
    const rec = trackProgress.revisionRecords[day.weekNumber];
    setRevScore(rec?.score !== undefined ? String(rec.score) : '');
    setRevMaxScore(rec?.maxScore !== undefined ? String(rec.maxScore) : '100');
    setRevNotes(rec?.notes || '');
    setRevPassed(rec?.passed ?? true);
  }, [day.weekNumber, trackProgress.revisionRecords]);

  const metrics = useMemo(() => {
    let completedCount = 0;
    let inProgressCount = 0;
    let incompleteCount = 0;

    for (let d = 1; d <= 100; d++) {
      const s = getTrackDayStatus(trackId, d);
      if (s === 'completed') completedCount++;
      else if (s === 'in-progress') inProgressCount++;
      else if (s === 'incomplete') incompleteCount++;
    }

    const totalActualSeconds = Object.values(trackProgress.studyTimeSeconds || {}).reduce(
      (sum, v) => sum + v,
      0
    );
    const actualHours = (totalActualSeconds / 3600).toFixed(1);
    const progressPct = Math.round((completedCount / 100) * 100);
    const revisionsLogged = Object.keys(trackProgress.revisionRecords || {}).length;

    return {
      completedCount,
      inProgressCount,
      incompleteCount,
      actualHours,
      progressPct,
      revisionsLogged
    };
  }, [getTrackDayStatus, trackId, trackProgress.studyTimeSeconds, trackProgress.revisionRecords]);

  const filteredGridDays = useMemo(() => {
    if (!searchTerm.trim()) return days;
    const q = searchTerm.toLowerCase();
    return days.filter(d => {
      const unlocked = isTrackDayUnlocked(trackId, d.dayNumber);
      const baseMatch =
        d.topic.toLowerCase().includes(q) ||
        d.phaseTitle.toLowerCase().includes(q) ||
        `day ${d.dayNumber}`.includes(q);
      if (baseMatch) return true;
      if (!unlocked) return false;
      return d.objective.toLowerCase().includes(q) || d.studentWork.toLowerCase().includes(q);
    });
  }, [days, searchTerm, isTrackDayUnlocked, trackId]);

  const visibleGridDays =
    searchTerm.trim() || showAll100Grid ? filteredGridDays : filteredGridDays.slice(0, 39);

  const handleToggleChecklist = (taskId: string) => {
    if (isLockedDay) return;
    const wasDone = !!trackProgress.completedTasks[taskId];
    toggleTrackTaskCompletion(trackId, day.dayNumber, taskId);
    if (!wasDone && completed + 1 === total) {
      try {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
      } catch {
        // Ignore if unavailable
      }
    }
  };

  const handleSaveNotes = () => {
    if (isLockedDay) return;
    saveTrackDayNotes(trackId, day.dayNumber, notesInput);
    setNotesSavedAlert(true);
    setTimeout(() => setNotesSavedAlert(false), 2000);
  };

  const handleSaveRevision = () => {
    if (!isWeekUnlocked) return;
    saveTrackRevisionRecord(trackId, day.weekNumber, {
      score: revScore !== '' ? Number(revScore) : undefined,
      maxScore: revMaxScore !== '' ? Number(revMaxScore) : undefined,
      notes: revNotes,
      passed: revPassed
    });
    setRevSavedAlert(true);
    setTimeout(() => setRevSavedAlert(false), 2000);
  };

  const isRunningThisTrackDay =
    activeTimer.isActive && activeTimer.trackId === trackId && activeTimer.dayNumber === day.dayNumber;

  const dayStudiedSeconds = trackProgress.studyTimeSeconds[day.dayNumber] || 0;
  const formatShortDuration = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Top Track Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="scenic-heading-surface px-4 py-3 space-y-1.5 w-fit max-w-full">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setCurrentPage('home_dashboard')}
              className="px-3 py-1 rounded-full bg-white border border-[#E0DCD3] hover:bg-[#FAF8F5] text-xs font-bold text-[#292929] flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D66F5A] flex items-center gap-1.5">
              {isDsa ? <Code2 className="w-4 h-4" /> : <Cloud className="w-4 h-4" />}
              <span>{isDsa ? 'INDEPENDENT TRACK · DSA IN C++' : 'INDEPENDENT TRACK · AZURE'}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#292929] tracking-tight">
            {overview.title}
          </h1>
          <p className="text-xs text-[#5A5650] flex items-center gap-1.5 flex-wrap">
            <Calendar className="w-3.5 h-3.5 text-[#D66F5A] shrink-0" />
            <span>
              {userRole === 'owner'
                ? `Calendar: 23 November 2026 – ${endDate} | ${
                    isDsa
                      ? 'Monday–Friday: 90 minutes | Saturday: 2 hours revision | Sunday: 2 hours revision'
                      : 'Monday–Friday: 1 hour | Saturday: 1 hour revision | Sunday: 1 hour revision'
                  } | Total: 100 consecutive calendar days.`
                : overview.calendarSummary}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => openDailyAiResources(trackId, day.dayNumber)}
            className="px-3.5 py-2 rounded-full bg-[#262524] hover:bg-[#3A3836] text-[#F3EFE6] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E7826D]" />
            <span>Day {day.dayNumber} AI Resources</span>
          </button>
          <button
            onClick={() => setShowOverview(!showOverview)}
            className="px-3.5 py-2 rounded-full bg-white border border-[#E0DCD3] hover:bg-[#FAF8F5] text-xs font-bold text-[#292929] cursor-pointer shadow-xs"
          >
            {showOverview ? 'Hide Plan Overview' : 'View Plan Overview & Phases'}
          </button>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 rounded-full bg-[#262524] hover:bg-[#3A3836] text-[#F3EFE6] text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#E7826D]" />
            <span>Open PDF</span>
          </a>
          <a
            href={pdfUrl}
            download={pdfFilename}
            className="px-3.5 py-2 rounded-full bg-white border border-[#E0DCD3] hover:bg-[#FAF8F5] text-xs font-bold text-[#292929] flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </a>
        </div>
      </div>

      {/* Collapsible PDF Plan Overview */}
      {showOverview && (
        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-[#E0DCD3] pb-2">
            <span className="font-bold text-[#292929] uppercase tracking-wider">{overview.subtitle}</span>
            <span className="font-mono text-[#78716C]">{startDate} – {endDate}</span>
          </div>
          <p className="text-[#5A5650] leading-relaxed">{overview.scopeNote}</p>
          <p className="text-[#5A5650] leading-relaxed">{overview.dailyStructure}</p>
          <div className="space-y-1.5 pt-1">
            <span className="font-bold text-[#292929] block">Phase Overview:</span>
            <ul className="space-y-1 list-disc pl-5 text-[#5A5650]">
              {overview.phases.map((phase, idx) => (
                <li key={idx}>{phase}</li>
              ))}
            </ul>
          </div>
          <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E0DCD3] text-[#292929]">
            <strong className="text-[#E7826D]">Completion &amp; Evidence Rule: </strong>
            <span>{overview.completionRule}</span>
          </div>
        </div>
      )}

      {/* Strict IST Schedule Banner if locked */}
      {isLockedDay && (
        <div className="p-4 rounded-2xl bg-[#262524] text-[#F3EFE6] border border-[#E7826D]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#E7826D] shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <span className="font-bold block">Day {day.dayNumber} Unlocks {lockStatus.unlockLabelIst}</span>
              <span className="text-[#C2BEB5]">
                Explore the complete 100-day {isDsa ? 'DSA in C++' : 'Azure'} roadmap structure now. Detailed tasks, notes, and timers unlock automatically at 00:00 IST.
              </span>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-[#E7826D]/15 border border-[#E7826D]/40 text-[#E7826D] font-mono font-bold text-xs shrink-0">
            {String(lockStatus.days).padStart(2, '0')}d : {String(lockStatus.hours).padStart(2, '0')}h : {String(lockStatus.minutes).padStart(2, '0')}m
          </span>
        </div>
      )}

      {/* 6 PASTEL KPI CARDS WITH CIRCLE ICON BADGES */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#FDF4EE] border border-[#F3D8C7] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-white text-[#D66F5A] border border-[#F3C8B2] flex items-center justify-center shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#736E65] block">Track Progress</span>
            <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {metrics.progressPct}%
            </span>
            <span className="text-[10px] text-[#78716C] block">100 total days</span>
          </div>
        </div>

        <div className="bg-[#F2FBF4] border border-[#BBF7D0] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-white text-[#15803D] border border-[#86EFAC] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#15803D] block">Completed</span>
            <span className="text-xl font-extrabold font-mono text-[#15803D] tabular-nums block leading-tight">
              {metrics.completedCount} / 100
            </span>
            <span className="text-[10px] text-[#4E7A5B] block">Verified days</span>
          </div>
        </div>

        <div className="bg-[#FFF9F0] border border-[#FED7AA] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-white text-[#D97706] border border-[#FCD34D] flex items-center justify-center shrink-0">
            <Hourglass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#C2410C] block">In Progress</span>
            <span className="text-xl font-extrabold font-mono text-[#D66F5A] tabular-nums block leading-tight">
              {metrics.inProgressCount}
            </span>
            <span className="text-[10px] text-[#9A5B36] block">Started days</span>
          </div>
        </div>

        <div className="bg-[#FFF4F4] border border-[#FECACA] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-white text-[#DC2626] border border-[#FCA5A5] flex items-center justify-center shrink-0">
            <XCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#B91C1C] block">Incomplete</span>
            <span className="text-xl font-extrabold font-mono text-[#B91C1C] tabular-nums block leading-tight">
              {metrics.incompleteCount}
            </span>
            <span className="text-[10px] text-[#994B4B] block">Past pending</span>
          </div>
        </div>

        <div className="bg-[#F6F3FC] border border-[#DDD6FE] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-white text-[#7C3AED] border border-[#C4B5FD] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#5B4D7A] block">Actual Study Time</span>
            <div className="flex items-baseline gap-1 leading-tight">
              <span className="text-lg font-extrabold font-mono text-[#292929] tabular-nums">
                {metrics.actualHours}h
              </span>
              <span className="text-[10px] text-[#736E65] font-mono">/ {totalPlannedHours}h</span>
            </div>
            <span className="text-[10px] text-[#78716C] block">Track timer recorded</span>
          </div>
        </div>

        <div className="bg-[#FFF8EF] border border-[#FDE2C4] rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-full bg-white text-[#D66F5A] border border-[#F3C8B2] flex items-center justify-center shrink-0">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#736E65] block">Weekly Reviews</span>
            <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {metrics.revisionsLogged} / 14
            </span>
            <span className="text-[10px] text-[#78716C] block">Checkpoints saved</span>
          </div>
        </div>
      </div>

      {/* TWO-COLUMN MAIN WORKSPACE MATCHING SCREENSHOTS 4 & 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Selected Day Header & Curriculum Card */}
          <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F4977E] to-[#D66F5A] text-white flex items-center justify-center shrink-0 shadow-sm">
                  {isDsa ? <Code2 className="w-5 h-5" /> : <Cloud className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#78716C]">
                    <span className="font-bold text-[#D66F5A] uppercase">{day.phaseTitle}</span>
                    <span>·</span>
                    <span className="font-mono">PDF Page {day.pdfPage}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#292929] truncate">
                    DAY {day.dayNumber} OF 100 — {day.topic}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedDay(Math.max(1, day.dayNumber - 1))}
                    disabled={day.dayNumber <= 1}
                    className="p-1.5 rounded-lg bg-[#FAF8F5] border border-[#E0DCD3] hover:bg-[#F3EFE6] text-[#292929] disabled:opacity-30 cursor-pointer"
                    title="Previous Day"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedDay(Math.min(100, day.dayNumber + 1))}
                    disabled={day.dayNumber >= 100}
                    className="p-1.5 rounded-lg bg-[#FAF8F5] border border-[#E0DCD3] hover:bg-[#F3EFE6] text-[#292929] disabled:opacity-30 cursor-pointer"
                    title="Next Day"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {day.dayNumber !== currentTrackDayNumber && (
                  <button
                    onClick={() => setSelectedDay(currentTrackDayNumber)}
                    className="text-xs font-bold text-[#D66F5A] hover:underline cursor-pointer px-2"
                  >
                    Jump to Day {currentTrackDayNumber} →
                  </button>
                )}

                <button
                  onClick={() => setCurrentPage('preparation_calendar')}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E0DCD3] hover:bg-[#F3EFE6] text-xs font-bold text-[#292929] flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#D66F5A]" />
                  <span>Track Calendar</span>
                </button>
              </div>
            </div>

            {/* Metadata strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E0DCD3] font-mono font-semibold text-[#292929]">
                  {day.dateString} ({day.dayOfWeek})
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E0DCD3] font-semibold text-[#292929] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D66F5A]" />
                  <span>Schedule: {day.scheduleLabel}</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E0DCD3] text-[#5A5650] font-semibold">
                  Week {day.weekNumber}
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-mono text-[#78716C]">
                  Logged: <strong className="text-[#292929]">{formatShortDuration(dayStudiedSeconds)}</strong>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-extrabold uppercase text-[11px] ${
                    status === 'completed'
                      ? 'bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC]'
                      : status === 'in-progress'
                      ? 'bg-[#FFEDD5] text-[#C2410C] border border-[#E7826D]'
                      : status === 'incomplete'
                      ? 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5]'
                      : 'bg-stone-100 text-stone-600 border border-stone-200'
                  }`}
                >
                  {status.replace('-', ' ')}
                </span>
                <span className="font-mono font-extrabold text-[#292929]">
                  {isDayUnlocked ? `${completed}/${total} (${percentage}%)` : 'LOCKED'}
                </span>
              </div>
            </div>

            {/* 2x2 Illustrated Curriculum Fields */}
            {isDayUnlocked ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-[#FFF9F5] to-[#FDF2EA] border border-[#F2DCD0] flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#D66F5A]">
                        <Target className="w-3.5 h-3.5" />
                        <span>Class Focus</span>
                      </div>
                      <p className="font-semibold text-[#292929] leading-relaxed">{day.classFocus}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/80 border border-[#F2DCD0] text-[#D66F5A] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-gradient-to-br from-[#FFF9F5] to-[#FDF2EA] border border-[#F2DCD0] flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#D66F5A]">
                        <Flag className="w-3.5 h-3.5" />
                        <span>Objective</span>
                      </div>
                      <p className="text-[#292929] leading-relaxed">{day.objective}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/80 border border-[#F2DCD0] text-[#D66F5A] flex items-center justify-center shrink-0">
                      {isDsa ? <Code2 className="w-5 h-5" /> : <Cloud className="w-5 h-5" />}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-gradient-to-br from-[#FFF9F5] to-[#FDF2EA] border border-[#F2DCD0] flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#D66F5A]">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Student Work</span>
                      </div>
                      <p className="text-[#292929] leading-relaxed">{day.studentWork}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/80 border border-[#F2DCD0] text-[#D66F5A] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-gradient-to-br from-[#FFF9F5] to-[#FDF2EA] border border-[#F2DCD0] flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#D66F5A]">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>Milestone / Output</span>
                      </div>
                      <p className="font-semibold text-[#292929] leading-relaxed">{day.milestoneOutput}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/80 border border-[#F2DCD0] text-[#16A34A] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E0DCD3] text-xs flex items-start gap-2">
                  <BookOpen className="w-4 h-4 text-[#D66F5A] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#292929]">Daily Scope: </span>
                    <span className="text-[#5A5650]">{day.dailyScope}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E0DCD3] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#292929]">
                    <Lock className="w-4 h-4 text-[#E7826D]" />
                    <span>Day {day.dayNumber} Detailed Tasks &amp; Completion Controls Locked</span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#78716C]">
                    Unlocks {lockStatus.unlockLabelIst}
                  </span>
                </div>
                <p className="text-xs text-[#5A5650] leading-relaxed">
                  Future task details, daily work instructions, deliverables, checklists, notes, and timers unlock automatically at{' '}
                  <strong className="text-[#292929] font-mono">{lockStatus.unlockLabelIst}</strong>.
                </p>
                <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
                  <div className="bg-white border border-[#E0DCD3] rounded-xl p-2.5 text-center">
                    <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block">
                      {String(lockStatus.days).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Days</span>
                  </div>
                  <div className="bg-white border border-[#E0DCD3] rounded-xl p-2.5 text-center">
                    <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block">
                      {String(lockStatus.hours).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Hours</span>
                  </div>
                  <div className="bg-white border border-[#E0DCD3] rounded-xl p-2.5 text-center">
                    <span className="text-xl font-extrabold font-mono text-[#292929] tabular-nums block">
                      {String(lockStatus.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Min</span>
                  </div>
                  <div className="bg-white border border-[#E0DCD3] rounded-xl p-2.5 text-center">
                    <span className="text-xl font-extrabold font-mono text-[#E7826D] tabular-nums block">
                      {String(lockStatus.seconds).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Sec</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 100-Day Interactive Track Grid */}
          <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CalendarDays className="w-4 h-4 text-[#D66F5A] mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#292929]">
                    100-Day {isDsa ? 'DSA in C++' : 'Azure'} Schedule Map
                  </h2>
                  <p className="text-xs text-[#5A5650]">
                    Click any day (D1–D100) to switch directly within this track.
                  </p>
                </div>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Filter 100 days by topic..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#FAF8F5] border border-[#E0DCD3] rounded-full text-xs text-[#292929] focus:outline-none focus:border-[#E7826D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {visibleGridDays.map(item => {
                const dStatus = getTrackDayStatus(trackId, item.dayNumber);
                const isSelected = item.dayNumber === day.dayNumber;
                const { completed: dDone, total: dTotal } = getTrackDayTaskCompletion(trackId, item.dayNumber);

                let boxStyle = 'bg-[#FAF8F5] text-[#736E65] border-[#E0DCD3] hover:border-[#292929]';
                let dotColor = 'bg-[#D5D0C7]';

                if (dStatus === 'completed') {
                  boxStyle = 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC] font-bold';
                  dotColor = 'bg-[#16A34A]';
                } else if (dStatus === 'in-progress') {
                  boxStyle = 'bg-[#FFEDD5] text-[#C2410C] border-[#E7826D] font-bold';
                  dotColor = 'bg-[#E7826D]';
                } else if (dStatus === 'incomplete') {
                  boxStyle = 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5] font-bold';
                  dotColor = 'bg-[#DC2626]';
                } else if (dStatus === 'locked') {
                  boxStyle = 'bg-[#F5F1EA] text-[#8E8980] border-[#EAE5DC]';
                  dotColor = 'bg-[#C9C3B9]';
                }

                return (
                  <button
                    key={item.dayNumber}
                    onClick={() => setSelectedDay(item.dayNumber)}
                    className={`group relative p-2 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${boxStyle} ${
                      isSelected ? 'ring-2 ring-[#E7826D] ring-offset-1 ring-offset-white' : ''
                    }`}
                    title={`Day ${item.dayNumber}: ${item.topic} (${item.dateString}) · ${dDone}/${dTotal}`}
                  >
                    <span className="font-mono text-xs font-bold tabular-nums">D{item.dayNumber}</span>
                    <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${dotColor}`} />
                  </button>
                );
              })}

              {!searchTerm.trim() && !showAll100Grid && (
                <button
                  type="button"
                  onClick={() => setShowAll100Grid(true)}
                  className="p-2 rounded-xl border border-[#D8D0C5] bg-white hover:bg-[#FAF8F5] text-[#292929] font-mono text-xs font-extrabold flex items-center justify-center cursor-pointer"
                  title="Show all 100 days"
                >
                  •••
                </button>
              )}
            </div>

            {showAll100Grid && !searchTerm.trim() && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAll100Grid(false)}
                  className="text-xs font-semibold text-[#D66F5A] hover:underline cursor-pointer"
                >
                  Collapse to Days 1–39
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (4 cols): Checklist + Week Checkpoint + Notes */}
        <div className="lg:col-span-4 space-y-5">
          {isDayUnlocked && (
            <>
              {/* Completion Checklist */}
              <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-[#EAE3D8] pb-2.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider">
                    <CalendarCheckIcon />
                    <span>Day {day.dayNumber} Completion Checklist</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#78716C]">
                    {completed}/{total} Done
                  </span>
                </div>

                <div className="space-y-2">
                  {day.checklist.map(item => {
                    const isDone = !!trackProgress.completedTasks[item.id];
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleToggleChecklist(item.id)}
                        className="flex items-start gap-2.5 p-3 rounded-xl border transition-colors bg-[#FAF8F5] hover:bg-[#F3EFE6] border-[#E0DCD3] cursor-pointer"
                      >
                        <div className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#A8A29E]" />
                          )}
                        </div>
                        <div className="space-y-0.5">
                          <span
                            className={`text-xs font-bold block ${
                              isDone ? 'text-[#78716C] line-through' : 'text-[#292929]'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="text-[11px] text-[#5A5650] block leading-snug">
                            {item.description}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Week Checkpoint */}
              {isWeekUnlocked && (
                <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-[#EAE3D8] pb-2.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider">
                      <Award className="w-4 h-4 text-[#E7826D]" />
                      <span>Week {day.weekNumber} Checkpoint</span>
                    </div>
                    {existingRevision && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          existingRevision.passed
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {existingRevision.passed ? 'Completed' : 'Needs Review'}
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-[#5A5650] leading-relaxed">
                    Log your Week {day.weekNumber} Saturday practical revision/assessment score and Sunday consolidation reflections for this track only.
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div>
                      <label className="text-[11px] font-semibold text-[#78716C] block mb-1">
                        Score Achieved
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={revScore}
                        onChange={e => setRevScore(e.target.value)}
                        placeholder="e.g. 85"
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E0DCD3] rounded-xl text-xs text-[#292929] focus:outline-none focus:border-[#E7826D]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#78716C] block mb-1">
                        Max Score
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={revMaxScore}
                        onChange={e => setRevMaxScore(e.target.value)}
                        placeholder="100"
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E0DCD3] rounded-xl text-xs text-[#292929] focus:outline-none focus:border-[#E7826D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#78716C] block mb-1">
                      Revision &amp; Error Log Notes
                    </label>
                    <textarea
                      value={revNotes}
                      onChange={e => setRevNotes(e.target.value)}
                      rows={2}
                      placeholder="Weak areas revisited, edge cases missed, or lab cleanup verified..."
                      className="w-full p-2.5 bg-[#FAF8F5] border border-[#E0DCD3] rounded-xl text-xs text-[#292929] focus:outline-none focus:border-[#E7826D]"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#292929] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={revPassed}
                      onChange={e => setRevPassed(e.target.checked)}
                      className="accent-[#E7826D] rounded"
                    />
                    <span>Mark Week {day.weekNumber} checkpoint passed</span>
                  </label>

                  <div className="flex items-center justify-between pt-1">
                    {revSavedAlert ? (
                      <span className="text-xs text-[#16A34A] font-bold">Saved!</span>
                    ) : (
                      <span className="text-[11px] text-[#78716C]">
                        {existingRevision
                          ? `Last saved: ${new Date(existingRevision.completedAt).toLocaleDateString()}`
                          : 'Not saved yet'}
                      </span>
                    )}
                    <button
                      onClick={handleSaveRevision}
                      className="px-4 py-2 bg-gradient-to-r from-[#D5674E] to-[#E7826D] hover:opacity-95 text-white text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Checkpoint</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Personal Study Notes */}
              <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-[#EAE3D8] pb-2.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider">
                    <FileText className="w-4 h-4 text-[#E7826D]" />
                    <span>Personal Notes &amp; Milestone Evidence (Day {day.dayNumber})</span>
                  </div>
                  {notesSavedAlert && (
                    <span className="text-xs text-[#16A34A] font-bold">Saved!</span>
                  )}
                </div>

                <textarea
                  value={notesInput}
                  onChange={e => setNotesInput(e.target.value)}
                  placeholder={
                    isDsa
                      ? 'Record C++ implementation notes, time/space complexity, dry-run traces, or compile errors fixed...'
                      : 'Record Azure service comparison notes, CLI/portal observations, lab cleanup confirmation, or notes...'
                  }
                  rows={3}
                  className="w-full p-3 bg-[#FAF8F5] border border-[#E0DCD3] rounded-xl text-[#292929] text-xs placeholder:text-[#A8A29E] focus:outline-none focus:border-[#E7826D] focus:bg-white"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveNotes}
                    className="px-4 py-2 bg-[#262524] hover:bg-[#3B3937] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Notes</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Source Syllabus Reference Box */}
          <div className="bg-white border border-[#E0DCD3] rounded-2xl p-4 shadow-sm space-y-1.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#292929]">
              <FileText className="w-4 h-4 text-[#E7826D]" />
              <span>Source Syllabus Reference</span>
            </div>
            <p className="text-[#5A5650] text-[11px] leading-relaxed">
              {pdfFilename} · 100 individual daily entries ({startDate} – {endDate}).
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Sunset Wave Timer Bar */}
      <div className="sticky bottom-3 z-20 pt-2">
        <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-[#1A1817] via-[#2D211B] to-[#1A1817] text-white border border-[#423228] shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Glowing sunset wave SVG across background */}
          <svg
            viewBox="0 0 800 80"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
            aria-hidden="true"
          >
            <path
              d="M0 60 Q200 20 400 50 T800 35"
              stroke="#F4977E"
              strokeWidth="2.5"
              fill="none"
            />
            <path
              d="M0 70 Q240 35 480 60 T800 48"
              stroke="#FDBA74"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>

          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#E7826D]/15 border border-[#E7826D]/40 text-[#E7826D] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#F4977E] block">
                {isDsa ? 'DSA in C++' : 'Azure'} Track Timer · {day.scheduleLabel}
              </span>
              <span className="text-xs text-[#E0DCD3] block">
                {!isDayUnlocked
                  ? `Locked until ${lockStatus.unlockLabelIst} (Asia/Kolkata).`
                  : userRole === 'guest'
                  ? `Guest Preview: Run the ${day.targetMinutes}-minute timer for Day ${day.dayNumber}.`
                  : `Independent timer for ${isDsa ? 'DSA in C++' : 'Azure'} Day ${day.dayNumber} (${day.topic}).`}
              </span>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 shrink-0">
            {!isDayUnlocked ? (
              <span className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[#E0DCD3] text-xs font-mono font-bold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#E7826D]" />
                <span>LOCKED UNTIL {lockStatus.unlockDateLabelIst.toUpperCase()}</span>
              </span>
            ) : isRunningThisTrackDay ? (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#E7826D] animate-pulse" />
                <span>{isDsa ? 'DSA' : 'Azure'} Timer Running in Header</span>
              </div>
            ) : (
              <button
                onClick={() => startTimer(day.dayNumber, day.targetMinutes, 'daily', trackId)}
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#E7826D] to-[#F4977E] hover:opacity-95 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-lg shadow-[#E7826D]/25 flex items-center justify-center gap-2 cursor-pointer transition-all uppercase tracking-wider"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>START {isDsa ? 'DSA' : 'AZURE'} TIMER ({day.targetMinutes}m)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CalendarCheckIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#D66F5A]" aria-hidden="true">
    <rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5 1.5V4M11 1.5V4M2 6.5H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M5.5 10L7.2 11.5L10.5 8.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
