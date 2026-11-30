import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ALL_180_DAYS } from '../data/syllabus';
import {
  Award,
  TrendingUp,
  Calendar,
  CheckCircle2,
  Target,
  Clock,
  BarChart3,
  Trophy,
  Code2,
  Terminal,
  Cloud,
  Cpu,
  BookOpen,
  Play
} from 'lucide-react';
import { EditorialHeroBanner } from './BrandAssets';

export const WeeklyProgressPage: React.FC = () => {
  const {
    state,
    getDayStatus,
    getDayTaskCompletion,
    setSelectedDayNumber,
    setCurrentPage
  } = useApp();

  const [activeTab, setActiveTab] = useState<'weekly' | 'milestones' | 'analytics'>('weekly');

  // Compute stats for all 26 weeks
  const totalWeeks = 26;
  const weeklyData = useMemo(() => {
    return Array.from({ length: totalWeeks }, (_, i) => i + 1)
      .map(wk => {
        const daysInWeek = ALL_180_DAYS.filter(d => d.weekNumber === wk);
        if (daysInWeek.length === 0) return null;

        let totalTasksInWeek = 0;
        let completedTasksInWeek = 0;
        let totalPlannedHours = 0;
        let totalStudiedSeconds = 0;

        daysInWeek.forEach(day => {
          const { completed, total } = getDayTaskCompletion(day.dayNumber);
          completedTasksInWeek += completed;
          totalTasksInWeek += total;
          totalPlannedHours += day.targetHours;
          totalStudiedSeconds += state.studyTimeSeconds[day.dayNumber] || 0;
        });

        const pendingTasks = totalTasksInWeek - completedTasksInWeek;
        const taskCompletionPct =
          totalTasksInWeek > 0 ? Math.round((completedTasksInWeek / totalTasksInWeek) * 100) : 0;
        const studiedHours = (totalStudiedSeconds / 3600).toFixed(1);

        const assessmentSubmission = state.assessmentSubmissions[wk];
        const assessmentPassed = !!assessmentSubmission?.passed;
        const assessmentScore = assessmentSubmission
          ? `${assessmentSubmission.score}/${assessmentSubmission.maxScore} (${assessmentSubmission.percentage}%)`
          : 'Not Submitted';

        // A week is marked completed ONLY when:
        // 1. All learning tasks for that week are done
        // 2. The mandatory Saturday assessment is submitted & passed
        const isWeekFullyCompleted =
          totalTasksInWeek > 0 && completedTasksInWeek === totalTasksInWeek && assessmentPassed;

        const moduleTitle = daysInWeek[0]?.moduleTitle || 'RAG Preparation';
        const moduleNumber = daysInWeek[0]?.moduleNumber || 1;
        const startDateStr = daysInWeek[0]?.dateString;
        const endDateStr = daysInWeek[daysInWeek.length - 1]?.dateString;

        return {
          weekNumber: wk,
          moduleNumber,
          moduleTitle,
          startDateStr,
          endDateStr,
          days: daysInWeek,
          totalTasks: totalTasksInWeek,
          completedTasks: completedTasksInWeek,
          pendingTasks,
          taskCompletionPct,
          plannedHours: totalPlannedHours,
          studiedHours,
          studiedSeconds: totalStudiedSeconds,
          assessmentPassed,
          assessmentScore,
          isWeekFullyCompleted
        };
      })
      .filter((w): w is NonNullable<typeof w> => w !== null);
  }, [getDayTaskCompletion, state.studyTimeSeconds, state.assessmentSubmissions]);

  const summary = useMemo(() => {
    const completedWeeksCount = weeklyData.filter(w => w.isWeekFullyCompleted).length;
    const totalTasks = weeklyData.reduce((s, w) => s + w.totalTasks, 0);
    const completedTasks = weeklyData.reduce((s, w) => s + w.completedTasks, 0);
    const plannedHours = weeklyData.reduce((s, w) => s + w.plannedHours, 0);
    const studiedSeconds = weeklyData.reduce((s, w) => s + w.studiedSeconds, 0);
    const studiedHours = (studiedSeconds / 3600).toFixed(1);
    const overallPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const hoursPct = plannedHours > 0 ? Math.round(((studiedSeconds / 3600) / plannedHours) * 100) : 0;
    return {
      completedWeeksCount,
      weeksPct: Math.round((completedWeeksCount / 26) * 100),
      totalTasks,
      completedTasks,
      plannedHours,
      studiedHours,
      overallPct,
      hoursPct
    };
  }, [weeklyData]);

  // Module milestones grouping for the Milestones tab
  const moduleMilestones = useMemo(() => {
    const map = new Map<
      number,
      {
        moduleNumber: number;
        moduleTitle: string;
        weeks: number[];
        completedTasks: number;
        totalTasks: number;
        passedAssessments: number;
      }
    >();
    for (const wk of weeklyData) {
      const existing = map.get(wk.moduleNumber) || {
        moduleNumber: wk.moduleNumber,
        moduleTitle: wk.moduleTitle,
        weeks: [],
        completedTasks: 0,
        totalTasks: 0,
        passedAssessments: 0
      };
      existing.weeks.push(wk.weekNumber);
      existing.completedTasks += wk.completedTasks;
      existing.totalTasks += wk.totalTasks;
      if (wk.assessmentPassed) existing.passedAssessments += 1;
      map.set(wk.moduleNumber, existing);
    }
    return Array.from(map.values()).sort((a, b) => a.moduleNumber - b.moduleNumber);
  }, [weeklyData]);

  const renderWeekVisual = (weekNumber: number) => {
    const mod = (weekNumber - 1) % 4;
    if (mod === 0) {
      return (
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#FDF5EE] to-[#F3E4D7] border border-[#E7D8C9] flex flex-col items-center justify-center shrink-0 shadow-xs">
          <div className="w-11 h-8 rounded-lg bg-[#292929] text-[#E7826D] flex items-center justify-center font-mono text-xs font-extrabold shadow-xs">
            &lt;/&gt;
          </div>
          <div className="w-12 h-1.5 rounded-full bg-[#D66F5A]/50 mt-1.5" />
          <div className="w-8 h-1 rounded-full bg-[#292929]/25 mt-1" />
        </div>
      );
    }
    if (mod === 1) {
      return (
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#F4F8FB] to-[#E5EFF7] border border-[#D4E2EE] flex flex-col items-center justify-center shrink-0 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-[#292929] text-[#F5B041] flex items-center justify-center shadow-xs">
            <Terminal className="w-5 h-5" />
          </div>
        </div>
      );
    }
    if (mod === 2) {
      return (
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#EEF7FB] to-[#DCECF7] border border-[#CBE0F0] flex flex-col items-center justify-center shrink-0 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-[#0284C7] text-white flex items-center justify-center font-extrabold text-[11px] shadow-xs">
            API
          </div>
        </div>
      );
    }
    return (
      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#FBF6F0] to-[#F3E8DC] border border-[#E7DFD3] flex flex-col items-center justify-center shrink-0 shadow-xs">
        <div className="w-11 h-11 rounded-xl bg-[#D66F5A] text-white flex items-center justify-center shadow-xs">
          <Cpu className="w-5 h-5" />
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Hero Banner matching Screenshot 9 */}
      <EditorialHeroBanner
        titlePrefix="Weekly Progress &"
        titleAccent="Milestones"
        subtitle="Track your weekly preparation, complete tasks, and achieve key milestones towards your goal."
        icon={<TrendingUp className="w-6 h-6" />}
        artwork="trophy"
      />

      {/* Top 5 KPI Cards matching Screenshot 9 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FDF0EB] text-[#D66F5A] flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#78716C] block">Total Weeks</span>
            <span className="text-lg font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              26
            </span>
            <span className="text-[10px] text-[#A8A29E] block">(180 Days)</span>
          </div>
        </div>

        <div className="bg-[#F4FBF6] border border-[#BBF7D0] rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#15803D] block">Weeks Completed</span>
            <span className="text-lg font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {summary.completedWeeksCount} / 26
            </span>
            <span className="text-[10px] text-[#4E7A5B] block">{summary.weeksPct}% of total weeks</span>
          </div>
        </div>

        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FDF0EB] text-[#D66F5A] flex items-center justify-center shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#78716C] block">Total Tasks</span>
            <span className="text-lg font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {summary.completedTasks} / {summary.totalTasks.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#A8A29E] block">{summary.overallPct}% completed</span>
          </div>
        </div>

        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#78716C] block">Total Study Hours</span>
            <span className="text-lg font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {summary.studiedHours} / {summary.plannedHours}h
            </span>
            <span className="text-[10px] text-[#A8A29E] block">{summary.hoursPct}% of target</span>
          </div>
        </div>

        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 shadow-xs flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="w-9 h-9 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-[#78716C] block">Overall Progress</span>
            <span className="text-lg font-extrabold font-mono text-[#292929] tabular-nums block leading-tight">
              {summary.overallPct}%
            </span>
            <div className="h-1.5 w-full bg-[#EDE8E0] rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-[#D66F5A] rounded-full transition-all"
                style={{ width: `${summary.overallPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sub Navigation Pills + Weeks Completed Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('weekly')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-2 ${
              activeTab === 'weekly'
                ? 'bg-gradient-to-r from-[#C85A32] to-[#E07553] text-white shadow-sm'
                : 'bg-white text-[#292929] border border-[#E0DCD3] hover:bg-[#FAF8F5]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Weekly Plan (All 26 Weeks)</span>
          </button>

          <button
            onClick={() => setActiveTab('milestones')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-2 ${
              activeTab === 'milestones'
                ? 'bg-gradient-to-r from-[#C85A32] to-[#E07553] text-white shadow-sm'
                : 'bg-white text-[#292929] border border-[#E0DCD3] hover:bg-[#FAF8F5]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Milestones</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'bg-gradient-to-r from-[#C85A32] to-[#E07553] text-white shadow-sm'
                : 'bg-white text-[#292929] border border-[#E0DCD3] hover:bg-[#FAF8F5]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Progress Analytics</span>
          </button>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E0DCD3] text-xs text-[#292929] shadow-xs self-start sm:self-auto">
          <TrendingUp className="w-4 h-4 text-[#D66F5A]" />
          <span>
            Weeks Completed:{' '}
            <strong className="font-mono text-[#292929] font-bold">
              {summary.completedWeeksCount} / {weeklyData.length}
            </strong>
          </span>
        </div>
      </div>

      {/* TAB 1: WEEKLY PLAN (ALL 26 WEEKS) */}
      {activeTab === 'weekly' && (
        <div className="space-y-3.5">
          {weeklyData.map(wk => (
            <div
              key={wk.weekNumber}
              className={`bg-white border rounded-2xl p-4 sm:p-5 transition-all shadow-xs ${
                wk.isWeekFullyCompleted
                  ? 'border-emerald-300'
                  : wk.taskCompletionPct > 0
                  ? 'border-[#E7826D]/50'
                  : 'border-[#E0DCD3]'
              }`}
            >
              <div className="flex flex-col md:flex-row items-start gap-4">
                {/* Left Module Icon Illustration */}
                {renderWeekVisual(wk.weekNumber)}

                {/* Right Main Content */}
                <div className="flex-1 w-full space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#D66F5A] to-[#E7826D] text-white">
                          WEEK {wk.weekNumber}
                        </span>
                        <span className="text-[#78716C] font-semibold flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#D66F5A]" />
                          {wk.startDateStr} – {wk.endDateStr}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#292929]">{wk.moduleTitle}</h3>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0 ${
                        wk.isWeekFullyCompleted
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : wk.taskCompletionPct > 0
                          ? 'bg-[#FDF0EB] text-[#C85A32] border border-[#F3C8B2]'
                          : 'bg-[#FAF8F5] text-[#5A5650] border border-[#E0DCD3]'
                      }`}
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>
                        {wk.isWeekFullyCompleted
                          ? 'WEEK COMPLETED'
                          : wk.taskCompletionPct > 0
                          ? 'IN PROGRESS'
                          : 'NOT STARTED'}
                      </span>
                    </span>
                  </div>

                  {/* Weekly Metrics Strip (4 Tiles) */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E7E0D5] flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#FDF0EB] text-[#D66F5A] flex items-center justify-center shrink-0 mt-0.5">
                        <Code2 className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-[#78716C] font-semibold block text-[11px]">Learning Tasks</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm font-extrabold font-mono text-[#292929] tabular-nums">
                            {wk.completedTasks} / {wk.totalTasks}
                          </span>
                          <span className="text-[10px] text-[#78716C]">({wk.taskCompletionPct}%)</span>
                        </div>
                        <span className="text-[10px] text-[#A8A29E]">{wk.pendingTasks} pending tasks</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E7E0D5] flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-[#78716C] font-semibold block text-[11px]">Study Hours</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm font-extrabold font-mono text-[#D66F5A] tabular-nums">
                            {wk.studiedHours}h
                          </span>
                          <span className="text-[10px] text-[#78716C] font-mono">/ {wk.plannedHours}h target</span>
                        </div>
                        <span className="text-[10px] text-[#A8A29E]">Mon-Fri 4h · Sat 3h · Sun 3h</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E7E0D5] flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0 mt-0.5">
                        <Award className={`w-3.5 h-3.5 ${wk.assessmentPassed ? 'text-[#16A34A]' : ''}`} />
                      </div>
                      <div>
                        <span className="text-[#78716C] font-semibold block text-[11px]">Saturday Assessment</span>
                        <span
                          className={`block font-bold ${
                            wk.assessmentPassed ? 'text-[#16A34A] font-mono text-xs' : 'text-[#292929] text-xs'
                          }`}
                        >
                          {wk.assessmentPassed ? 'Passed' : 'Pending Exam'}
                        </span>
                        <span className="text-[10px] text-[#A8A29E]">Score: {wk.assessmentScore}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E7E0D5] flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#FDF0EB] text-[#D66F5A] flex items-center justify-center shrink-0 mt-0.5">
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-[#78716C] font-semibold block text-[11px]">Sunday Revision</span>
                        <span className="text-xs font-bold text-[#292929] block">Included in Schedule</span>
                        <span className="text-[10px] text-[#A8A29E]">3 hours dedicated review</span>
                      </div>
                    </div>
                  </div>

                  {/* Days in Week Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-xs font-semibold text-[#78716C] mr-1">Days:</span>
                    {wk.days.map(d => {
                      const status = getDayStatus(d.dayNumber);
                      let chipColor = 'bg-[#FAF8F5] text-[#5A5650] border-[#E0DCD3] hover:border-[#292929]';
                      if (status === 'completed')
                        chipColor = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold';
                      else if (status === 'in-progress')
                        chipColor = 'bg-[#FDF0EB] text-[#C85A32] border-[#E7826D]/50 font-bold';
                      else if (status === 'incomplete')
                        chipColor = 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';

                      return (
                        <button
                          key={d.dayNumber}
                          onClick={() => {
                            setSelectedDayNumber(d.dayNumber);
                            setCurrentPage('today_work');
                          }}
                          className={`px-2.5 py-1 rounded-full border text-[11px] font-mono cursor-pointer transition-colors ${chipColor}`}
                          title={`Day ${d.dayNumber}: ${d.topic}`}
                        >
                          D{d.dayNumber} ({d.dayOfWeek.slice(0, 3)})
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: MILESTONES */}
      {activeTab === 'milestones' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {moduleMilestones.map(m => {
            const pct = m.totalTasks > 0 ? Math.round((m.completedTasks / m.totalTasks) * 100) : 0;
            return (
              <div
                key={m.moduleNumber}
                className="bg-white border border-[#E0DCD3] rounded-2xl p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#FDF0EB] text-[#D66F5A] border border-[#F3C8B2] text-[10px] font-mono font-bold uppercase">
                      Module {m.moduleNumber} · Weeks {m.weeks[0]}–{m.weeks[m.weeks.length - 1]}
                    </span>
                    <h3 className="text-base font-extrabold text-[#292929] mt-1.5">{m.moduleTitle}</h3>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-[#D66F5A]">{pct}%</span>
                </div>

                <div className="h-2 w-full bg-[#EDE8E0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#D66F5A] to-[#E7826D] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[#78716C]">
                  <span>
                    Tasks: <strong className="text-[#292929] font-mono">{m.completedTasks}/{m.totalTasks}</strong>
                  </span>
                  <span>
                    Assessments Passed:{' '}
                    <strong className="text-[#16A34A] font-mono">
                      {m.passedAssessments}/{m.weeks.length}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: PROGRESS ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="bg-white border border-[#E0DCD3] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-[#E0DCD3] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#292929]">26-Week Task &amp; Hour Analytics</h2>
              <p className="text-xs text-[#78716C]">
                Verified task completion and timer hours across every week in the 180-day program.
              </p>
            </div>
            <Cloud className="w-5 h-5 text-[#D66F5A]" />
          </div>

          <div className="space-y-2.5">
            {weeklyData.map(wk => (
              <div key={wk.weekNumber} className="flex items-center gap-3 text-xs">
                <span className="w-14 font-mono font-bold text-[#292929] shrink-0">W{wk.weekNumber}</span>
                <div className="flex-1 h-3 bg-[#FAF8F5] border border-[#E0DCD3] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C85A32] to-[#E7826D] rounded-full transition-all"
                    style={{ width: `${wk.taskCompletionPct}%` }}
                  />
                </div>
                <span className="w-20 text-right font-mono text-[#78716C] shrink-0">
                  {wk.completedTasks}/{wk.totalTasks} ({wk.taskCompletionPct}%)
                </span>
                <span className="w-20 text-right font-mono font-bold text-[#D66F5A] shrink-0">
                  {wk.studiedHours}h / {wk.plannedHours}h
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
