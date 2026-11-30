import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ALL_180_DAYS } from '../data/syllabus';
import { getDayLockStatus, MAIN_TRACK_MAX_DAYS, DAILY_PREPARATION_START_ISO_IST } from '../utils/dailyLock';
import { OWNER_RELAUNCH_START_ISO_IST } from '../utils/relaunch';
import { UI_ARTWORK } from './BrandAssets';
import {
  Clock,
  CheckCircle2,
  Circle,
  Play,
  RotateCcw,
  BookOpen,
  Code,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  Save,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  Calendar
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const TodayWorkPage: React.FC = () => {
  const {
    state,
    nowTimestamp,
    currentDayNumber,
    selectedDayNumber,
    setSelectedDayNumber,
    isDayUnlocked,
    getDayStatus,
    getDayTaskCompletion,
    toggleTaskCompletion,
    saveDayNotes,
    startTimer,
    activeTimer,
    userRole,
    openDailyAiResources
  } = useApp();

  const day = ALL_180_DAYS[selectedDayNumber - 1] || ALL_180_DAYS[0];
  const isUnlocked = isDayUnlocked(day.dayNumber);
  const lockStatus = getDayLockStatus(
    day.dayNumber,
    nowTimestamp,
    MAIN_TRACK_MAX_DAYS,
    userRole === 'owner' ? OWNER_RELAUNCH_START_ISO_IST : DAILY_PREPARATION_START_ISO_IST
  );
  const { completed, total, percentage } = getDayTaskCompletion(day.dayNumber);
  const status = getDayStatus(day.dayNumber);

  const [notesInput, setNotesInput] = useState(state.dayNotes[day.dayNumber] || '');
  const [notesSavedAlert, setNotesSavedAlert] = useState(false);

  React.useEffect(() => {
    setNotesInput(state.dayNotes[day.dayNumber] || '');
  }, [day.dayNumber, state.dayNotes]);

  const handleToggle = (taskId: string) => {
    if (!isUnlocked) return;
    toggleTaskCompletion(day.dayNumber, taskId);

    if (!state.completedTasks[taskId] && completed + 1 === total) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Safe fallback
      }
    }
  };

  const handleSaveNotes = () => {
    if (!isUnlocked) return;
    saveDayNotes(day.dayNumber, notesInput);
    setNotesSavedAlert(true);
    setTimeout(() => setNotesSavedAlert(false), 2000);
  };

  const isCurrentDay = day.dayNumber === currentDayNumber;
  const isSaturday = day.dayOfWeek === 'Saturday';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Top Day Navigation & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSelectedDayNumber(Math.max(1, day.dayNumber - 1))}
              disabled={day.dayNumber <= 1}
              className="p-2 rounded-xl bg-white border border-[#E0DCD3] hover:bg-[#FAF8F5] text-[#292929] disabled:opacity-30 cursor-pointer transition-colors shadow-xs"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDayNumber(Math.min(180, day.dayNumber + 1))}
              disabled={day.dayNumber >= 180}
              className="p-2 rounded-xl bg-white border border-[#E0DCD3] hover:bg-[#FAF8F5] text-[#292929] disabled:opacity-30 cursor-pointer transition-colors shadow-xs"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="scenic-heading-surface px-4 py-2 flex items-center gap-3 w-fit max-w-full">
            <div className="w-10 h-10 rounded-xl bg-[#FDF0EB] border border-[#F3C8B2] text-[#D66F5A] hidden sm:flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
                <span className="font-extrabold text-[#D66F5A] uppercase tracking-wide">
                  MODULE {day.moduleNumber}: {day.moduleTitle}
                </span>
                <span>·</span>
                <span>PDF {day.pdfPage ? `Page ${day.pdfPage}` : 'Reference'}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#292929] tracking-tight">
                TODAY WORK — DAY {day.dayNumber}
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => openDailyAiResources('main', day.dayNumber)}
            className="px-4 py-2 rounded-xl bg-[#262524] hover:bg-[#3A3836] text-[#F3EFE6] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E7826D]" />
            <span>Day {day.dayNumber} AI Resources</span>
          </button>

          {!isCurrentDay && (
            <button
              onClick={() => setSelectedDayNumber(currentDayNumber)}
              className="px-4 py-2 rounded-xl bg-white border border-[#E7826D]/60 hover:bg-[#FDF0EB] text-[#D66F5A] text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              Jump to Current (Day {currentDayNumber})
            </button>
          )}
        </div>
      </div>

      {/* Day Header Summary Card with Desk Artwork */}
      <div className="relative overflow-hidden bg-white border border-[#E5D8CA] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] text-[#292929] font-mono font-bold border border-[#E0DCD3] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#D66F5A]" />
                <span>{day.dateString}</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] text-[#5A5650] font-semibold border border-[#E0DCD3]">
                {day.dayOfWeek}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] text-[#292929] font-semibold border border-[#E0DCD3] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D66F5A]" />
                <span>Target: {day.targetHours} Hours</span>
              </span>
              {isSaturday && (
                <span className="px-2.5 py-1 rounded-lg bg-[#FDF0EB] text-[#D66F5A] font-bold border border-[#F3C8B2]">
                  + 3h Mandatory Assessment
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#292929] pt-0.5">
              {day.topic}
            </h2>
            <p className="text-xs text-[#78716C] font-medium">
              Daily Focus: <span className="text-[#292929] font-semibold">{day.focusType}</span>
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="hidden xl:block w-56 h-24 rounded-xl overflow-hidden border border-[#EFE5D8] bg-[#FDF9F5]">
              <img src={UI_ARTWORK.heroStudyDesk} alt="" className="w-full h-full object-cover" />
            </div>

            <div className="flex flex-col items-start lg:items-end">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-[#78716C]">Day Status:</span>
                <span
                  className={`px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                    status === 'completed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : status === 'in-progress'
                      ? 'bg-[#FDF0EB] text-[#D66F5A] border border-[#F3C8B2]'
                      : status === 'incomplete'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-stone-100 text-stone-600 border border-stone-200'
                  }`}
                >
                  {status.replace('-', ' ')}
                </span>
              </div>
              {isUnlocked ? (
                <span className="font-mono text-base font-extrabold text-[#292929] tabular-nums">
                  {completed} / {total} tasks ({percentage}%)
                </span>
              ) : (
                <span className="font-mono text-xs font-semibold text-[#78716C] flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-[#E7826D]" />
                  <span>Unlocks {lockStatus.unlockLabelIst}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Sleek Progress Track */}
        <div className="w-full h-2.5 bg-[#F4EFE7] rounded-full overflow-hidden border border-[#E5DDD1]">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isUnlocked && percentage === 100
                ? 'bg-[#16A34A]'
                : isUnlocked && percentage > 0
                ? 'bg-gradient-to-r from-[#D66F5A] to-[#F4977E]'
                : 'bg-transparent'
            }`}
            style={{ width: `${isUnlocked ? percentage : 0}%` }}
          />
        </div>
      </div>

      {/* Strict IST Daily Lock Panel */}
      {!isUnlocked ? (
        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E0DCD3] pb-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#292929] text-[#E7826D] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#292929]">
                  Day {day.dayNumber} Daily Tasks Locked
                </h3>
                <p className="text-xs text-[#78716C] mt-0.5">
                  Scheduled Unlock: <strong className="text-[#292929] font-mono">{lockStatus.unlockLabelIst}</strong> (Asia/Kolkata)
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 border border-stone-200 text-xs font-bold uppercase tracking-wider shrink-0 self-start">
              Locked Until {lockStatus.unlockDateLabelIst}
            </span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E0DCD3] space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#E7826D] shrink-0 mt-0.5" />
              <p className="text-xs text-[#5A5650] leading-relaxed">
                You can browse the 180-day roadmap structure, modules, topics, and schedule dates at any time. Detailed subtopic checklists, practical implementation tasks, deliverables, personal notes, and completion timers for Day {day.dayNumber} remain hidden until{' '}
                <strong className="text-[#292929] font-mono">{lockStatus.unlockLabelIst}</strong> and unlock automatically on schedule.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-3 max-w-md mx-auto pt-1">
              <div className="bg-white border border-[#E0DCD3] rounded-xl p-3 text-center">
                <span className="text-2xl font-extrabold font-mono text-[#292929] tabular-nums block">
                  {String(lockStatus.days).padStart(2, '0')}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Days</span>
              </div>
              <div className="bg-white border border-[#E0DCD3] rounded-xl p-3 text-center">
                <span className="text-2xl font-extrabold font-mono text-[#292929] tabular-nums block">
                  {String(lockStatus.hours).padStart(2, '0')}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Hours</span>
              </div>
              <div className="bg-white border border-[#E0DCD3] rounded-xl p-3 text-center">
                <span className="text-2xl font-extrabold font-mono text-[#292929] tabular-nums block">
                  {String(lockStatus.minutes).padStart(2, '0')}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Minutes</span>
              </div>
              <div className="bg-white border border-[#E0DCD3] rounded-xl p-3 text-center">
                <span className="text-2xl font-extrabold font-mono text-[#E7826D] tabular-nums block">
                  {String(lockStatus.seconds).padStart(2, '0')}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">Seconds</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#292929] text-[#F3EFE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs">
              <span className="font-bold text-[#E7826D] uppercase tracking-wider block">
                Study Timer Locked · {day.targetHours} Hours Scheduled
              </span>
              <span className="text-[#C2BEB5]">
                Timer and completion controls activate automatically at {lockStatus.unlockLabelIst}.
              </span>
            </div>
            <span className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-mono font-bold text-[#E0DCD3] flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
              <Lock className="w-3.5 h-3.5 text-[#E7826D]" />
              <span>LOCKED</span>
            </span>
          </div>
        </div>
      ) : (
        <>
          {/* BENTO 3-COLUMN WORKSPACE MATCHING SCREENSHOT 3 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            {/* LEFT COLUMN: Section 1 Core Topic & Subtopics */}
            <div className="relative overflow-hidden bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider border-b border-[#EAE3D8] pb-2.5">
                <BookOpen className="w-4 h-4 text-[#E7826D]" />
                <span>1. Core Topic &amp; Subtopics to Learn</span>
              </div>

              <div
                onClick={() => handleToggle(`${day.dayNumber}_concept`)}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE6] border border-[#E0DCD3] cursor-pointer transition-colors"
              >
                <div className="mt-0.5 shrink-0">
                  {state.completedTasks[`${day.dayNumber}_concept`] ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#A8A29E] hover:text-[#292929]" />
                  )}
                </div>
                <div className="flex-1">
                  <span
                    className={`text-sm font-bold block ${
                      state.completedTasks[`${day.dayNumber}_concept`]
                        ? 'text-[#78716C] line-through'
                        : 'text-[#292929]'
                    }`}
                  >
                    Deep study and conceptual notes for {day.topic}
                  </span>
                  <span className="text-xs text-[#78716C] block mt-1 leading-relaxed">
                    Understand theoretical foundations, trade-offs, and failure boundaries without reading notes.
                  </span>
                </div>
              </div>

              <div className="pl-2 space-y-2 relative z-10">
                <span className="text-[11px] font-bold text-[#78716C] uppercase tracking-wider block">
                  Required Subtopics Checklist:
                </span>
                <div className="space-y-1.5">
                  {day.subtopics.map((sub, idx) => {
                    const taskId = `${day.dayNumber}_subtopic_${idx}`;
                    const isChecked = !!state.completedTasks[taskId];

                    return (
                      <div
                        key={taskId}
                        onClick={() => handleToggle(taskId)}
                        className="flex items-center gap-2.5 py-1.5 px-2.5 rounded-lg hover:bg-[#FAF8F5] cursor-pointer transition-colors"
                      >
                        <div className="shrink-0">
                          {isChecked ? (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#A8A29E]" />
                          )}
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            isChecked ? 'text-[#78716C] line-through' : 'text-[#292929]'
                          }`}
                        >
                          {sub}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* MIDDLE COLUMN: Section 2 Practical + Section 3 Deliverable */}
            <div className="space-y-5">
              {/* Section 2 */}
              <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider border-b border-[#EAE3D8] pb-2.5">
                  <Code className="w-4 h-4 text-[#E7826D]" />
                  <span>2. Practical Implementation Task</span>
                </div>

                <div
                  onClick={() => handleToggle(`${day.dayNumber}_practical`)}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE6] border border-[#E0DCD3] cursor-pointer transition-colors"
                >
                  <div className="mt-0.5 shrink-0">
                    {state.completedTasks[`${day.dayNumber}_practical`] ? (
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#A8A29E] hover:text-[#292929]" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <span
                      className={`text-sm font-bold block ${
                        state.completedTasks[`${day.dayNumber}_practical`]
                          ? 'text-[#78716C] line-through'
                          : 'text-[#292929]'
                      }`}
                    >
                      {day.practicalTask}
                    </span>
                    <div className="text-xs text-[#5A5650] leading-relaxed">
                      <strong className="text-[#D66F5A] font-bold">Stated Syllabus Output: </strong>
                      <span>{day.output}</span>
                    </div>
                    <div className="text-xs text-[#5A5650] leading-relaxed">
                      <strong className="text-[#D66F5A] font-bold">Expected Learning Outcome: </strong>
                      <span className="text-[#292929]">{day.expectedOutcome}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3 */}
              <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider border-b border-[#EAE3D8] pb-2.5">
                  <FileCheck className="w-4 h-4 text-[#E7826D]" />
                  <span>3. Required Deliverable Artifact</span>
                </div>

                <div
                  onClick={() => handleToggle(`${day.dayNumber}_deliverable`)}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE6] border border-[#E0DCD3] cursor-pointer transition-colors"
                >
                  <div className="mt-0.5 shrink-0">
                    {state.completedTasks[`${day.dayNumber}_deliverable`] ? (
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#A8A29E] hover:text-[#292929]" />
                    )}
                  </div>
                  <div>
                    <span
                      className={`text-sm font-bold block ${
                        state.completedTasks[`${day.dayNumber}_deliverable`]
                          ? 'text-[#78716C] line-through'
                          : 'text-[#292929]'
                      }`}
                    >
                      Deliverable: {day.deliverable}
                    </span>
                    <span className="text-xs text-[#78716C] mt-1 block leading-relaxed">
                      Produce concrete evidence: source code file, tested script, or markdown architecture documentation.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Section 4 Revision + Notes */}
            <div className="space-y-5">
              {/* Section 4 */}
              <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider border-b border-[#EAE3D8] pb-2.5">
                  <RotateCcw className="w-4 h-4 text-[#E7826D]" />
                  <span>4. Daily Revision &amp; Consolidation Tasks</span>
                </div>

                <div className="space-y-2">
                  {day.revisionTasks.map((rev, idx) => {
                    const revId = `${day.dayNumber}_revision_${idx}`;
                    const isChecked = !!state.completedTasks[revId];

                    return (
                      <div
                        key={revId}
                        onClick={() => handleToggle(revId)}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE6] border border-[#E0DCD3] cursor-pointer transition-colors"
                      >
                        <div className="mt-0.5 shrink-0">
                          {isChecked ? (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#A8A29E]" />
                          )}
                        </div>
                        <span
                          className={`text-xs leading-snug ${
                            isChecked ? 'text-[#78716C] line-through' : 'text-[#292929]'
                          }`}
                        >
                          {rev}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 5: Notes */}
              <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-[#EAE3D8] pb-2.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#292929] uppercase tracking-wider">
                    <FileText className="w-4 h-4 text-[#E7826D]" />
                    <span>Personal Study Notes &amp; Questions</span>
                  </div>
                  {notesSavedAlert && (
                    <span className="text-[11px] text-[#16A34A] font-bold">Saved!</span>
                  )}
                </div>

                <textarea
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Record your architectural thoughts, failure cases encountered, and questions for Day review..."
                  rows={4}
                  className="w-full p-3 bg-[#FAF8F5] border border-[#E0DCD3] rounded-xl text-[#292929] text-xs placeholder:text-[#A8A29E] focus:outline-none focus:border-[#E7826D] focus:bg-white transition-colors"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveNotes}
                    className="px-4 py-2 bg-[#262524] hover:bg-[#3B3937] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Notes</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Dark Timer Bar */}
          <div className="sticky bottom-3 z-20 pt-2">
            <div className="relative overflow-hidden p-4 rounded-2xl bg-[#1F1E1C] text-white border border-[#3B352F] shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#E7826D]/15 border border-[#E7826D]/40 text-[#E7826D] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#F4977E] block">
                    Smart Study Timer · {day.targetHours} Hours Target
                  </span>
                  <span className="text-xs text-[#E0DCD3] block">
                    {userRole === 'guest'
                      ? 'Guest Preview: Test the timer without modifying Steeven’s actual record.'
                      : `Ready to focus? Launch the accurate study session timer for Day ${day.dayNumber}.`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {activeTimer.isActive && (!activeTimer.trackId || activeTimer.trackId === 'main') && activeTimer.dayNumber === day.dayNumber ? (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-[#E7826D] animate-pulse" />
                    <span>Timer Running in Header</span>
                  </div>
                ) : (
                  <button
                    onClick={() => startTimer(day.dayNumber, day.targetHours * 60, 'daily', 'main')}
                    className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#E7826D] to-[#F4977E] hover:opacity-95 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-lg shadow-[#E7826D]/25 flex items-center justify-center gap-2 cursor-pointer transition-all uppercase tracking-wider"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>START PREPARATION</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
