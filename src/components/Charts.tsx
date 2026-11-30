import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ALL_180_DAYS } from '../data/syllabus';
import {
  Flag,
  BarChart3,
  Layers,
  CalendarDays,
  Award,
  FileText
} from 'lucide-react';

export const OverallProgressBar: React.FC = () => {
  const { state, currentDayNumber } = useApp();

  const completedCount = Object.values(state.completedDays).filter(Boolean).length;
  const percentage = Math.round((completedCount / 180) * 100);

  return (
    <div className="bg-white border border-[#E0DCD3] rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2.5 gap-2">
        <div className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-[#D66F5A]" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#292929]">
            Overall 180-Day Preparation Journey
          </span>
        </div>
        <span className="text-sm font-bold font-mono text-[#D66F5A] tabular-nums">
          {completedCount} / 180 Days ({percentage}%)
        </span>
      </div>
      <div className="w-full h-3 bg-[#EFEAE2] rounded-full overflow-hidden p-0.5 border border-[#DDD5C9]">
        <div
          className="h-full bg-gradient-to-r from-[#D66F5A] to-[#F4977E] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${completedCount > 0 ? Math.max(percentage, 2) : 0}%` }}
        />
      </div>
      <div className="flex justify-between items-center text-[11px] text-[#736E65] mt-2 font-mono">
        <span>Day 1 (23 Nov 2026)</span>
        <span className="font-semibold text-[#292929]">
          Position: Day {state.lastActiveDayNumber || currentDayNumber}
        </span>
        <span>Day 180 (21 May 2027)</span>
      </div>
    </div>
  );
};

export const CompletionTrajectoryChart: React.FC = () => {
  const { state, currentDayNumber } = useApp();
  const [hoveredPoint, setHoveredPoint] = useState<{ day: number; count: number; x: number; y: number } | null>(null);

  const checkpoints = [1, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180];

  const data = checkpoints.map(day => {
    let completedUpToDay = 0;
    for (let d = 1; d <= day; d++) {
      if (state.completedDays[d]) completedUpToDay++;
    }
    const target = Math.min(day, 180);
    return { day, actual: completedUpToDay, target };
  });

  const width = 460;
  const height = 165;
  const padding = 28;

  const getX = (day: number) => padding + ((day - 1) / 179) * (width - 2 * padding);
  const getY = (val: number) => height - padding - (val / 180) * (height - 2 * padding);

  const targetPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.day)} ${getY(d.target)}`).join(' ');
  const actualPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.day)} ${getY(d.actual)}`).join(' ');

  return (
    <div className="bg-white border border-[#E0DCD3] rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-start gap-2">
          <BarChart3 className="w-4 h-4 text-[#E7826D] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#292929]">
              180-Day Completion Trajectory
            </h3>
            <p className="text-[11px] text-[#736E65]">Planned Target vs Verified Completed Days</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 text-[10px] shrink-0 pt-0.5">
          <span className="flex items-center gap-1 text-[#736E65]">
            <span className="w-2.5 border-t border-dashed border-[#A8A49C]" /> Planned
          </span>
          <span className="flex items-center gap-1 text-[#D66F5A] font-bold">
            <span className="w-2.5 h-1 bg-[#E7826D] rounded" /> Actual
          </span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {[0, 45, 90, 135, 180].map(v => (
            <g key={v}>
              <line
                x1={padding}
                y1={getY(v)}
                x2={width - padding}
                y2={getY(v)}
                stroke="#EAE5DC"
                strokeWidth="1"
              />
              <text x={padding - 6} y={getY(v) + 3} fill="#736E65" fontSize="9" textAnchor="end" className="font-mono">
                {v}
              </text>
            </g>
          ))}

          <path d={targetPath} fill="none" stroke="#C2BEB5" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d={actualPath} fill="none" stroke="#E7826D" strokeWidth="2.5" />

          {data.map(d => (
            <circle
              key={d.day}
              cx={getX(d.day)}
              cy={getY(d.actual)}
              r={d.day === (state.lastActiveDayNumber || currentDayNumber) ? 4.5 : 3}
              fill={d.actual > 0 ? '#16A34A' : '#E7826D'}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredPoint({ day: d.day, count: d.actual, x: getX(d.day), y: getY(d.actual) })}
              onMouseLeave={() => setHoveredPoint(null)}
            />
          ))}
        </svg>

        {hoveredPoint && (
          <div
            className="absolute z-10 px-2.5 py-1 bg-[#292929] text-[#F3EFE6] rounded text-[11px] shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-full"
            style={{ left: `${(hoveredPoint.x / width) * 100}%`, top: `${(hoveredPoint.y / height) * 100}%` }}
          >
            Day {hoveredPoint.day}: {hoveredPoint.count} days completed
          </div>
        )}
      </div>
    </div>
  );
};

export const StudyHoursChart: React.FC = () => {
  const { state } = useApp();

  const moduleData = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(modNum => {
    const daysInMod = ALL_180_DAYS.filter(d => d.moduleNumber === modNum);
    const targetHours = daysInMod.reduce((sum, d) => sum + d.targetHours, 0);
    const actualSeconds = daysInMod.reduce((sum, d) => sum + (state.studyTimeSeconds[d.dayNumber] || 0), 0);
    const actualHours = Math.round((actualSeconds / 3600) * 10) / 10;
    return {
      module: `M${modNum}`,
      title: daysInMod[0]?.moduleTitle || `Module ${modNum}`,
      target: targetHours,
      actual: actualHours
    };
  });

  const maxVal = Math.max(...moduleData.map(m => Math.max(m.target, m.actual, 55)));

  return (
    <div className="bg-white border border-[#E0DCD3] rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-start gap-2">
          <Layers className="w-4 h-4 text-[#E7826D] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#292929]">
              Study Hours by Module
            </h3>
            <p className="text-[11px] text-[#736E65]">Target vs Actual Recorded Hours</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 text-[10px] shrink-0 pt-0.5">
          <span className="flex items-center gap-1 text-[#736E65]">
            <span className="w-2.5 h-2.5 bg-[#EAE5DC] rounded-full" /> Target
          </span>
          <span className="flex items-center gap-1 text-[#D66F5A] font-bold">
            <span className="w-2.5 h-2.5 bg-[#E7826D] rounded-full" /> Logged
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 pt-4 items-end h-36">
        {moduleData.map(item => {
          const targetPct = (item.target / maxVal) * 100;
          const actualPct = (item.actual / maxVal) * 100;

          return (
            <div key={item.module} className="flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full flex gap-0.5 items-end justify-center h-24 relative">
                <div
                  className="w-2 bg-[#E9E2D8] rounded-t-full"
                  style={{ height: `${targetPct}%` }}
                  title={`${item.title}: Target ${item.target}h`}
                />
                {item.actual > 0 && (
                  <div
                    className="w-2 bg-[#E7826D] rounded-t-full transition-all"
                    style={{ height: `${Math.max(6, actualPct)}%` }}
                    title={`${item.title}: Actual ${item.actual}h`}
                  />
                )}
              </div>
              <span className="text-[9.5px] font-mono text-[#5A5650]">{item.module}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const WeeklyProgressChart: React.FC = () => {
  const { getDayStatus } = useApp();

  const weeks = Array.from({ length: 6 }, (_, i) => i + 1).map(wk => {
    const daysInWeek = ALL_180_DAYS.filter(d => d.weekNumber === wk);
    const completedDays = daysInWeek.filter(d => getDayStatus(d.dayNumber) === 'completed').length;
    const pct = Math.round((completedDays / 7) * 100);
    return { week: `W${wk}`, completedDays, pct };
  });

  return (
    <div className="bg-white border border-[#E0DCD3] rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-sm">
      <div className="flex items-start gap-2 mb-3">
        <CalendarDays className="w-4 h-4 text-[#E7826D] mt-0.5 shrink-0" />
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#292929]">
            Weekly Completion Progress
          </h3>
          <p className="text-[11px] text-[#736E65]">Verified days completed per week</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {weeks.map(w => (
          <div key={w.week} className="flex items-center gap-2.5 text-xs">
            <span className="font-mono text-[#292929] w-6 font-bold">{w.week}</span>
            <div className="flex-1 h-2.5 bg-[#EFEAE2] rounded-full overflow-hidden border border-[#DDD5C9]">
              <div
                className={`h-full rounded-full transition-all ${
                  w.pct === 100 ? 'bg-[#16A34A]' : w.pct > 0 ? 'bg-[#E7826D]' : 'bg-transparent'
                }`}
                style={{ width: `${w.pct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-[#5A5650] w-10 text-right tabular-nums">
              {w.completedDays}/7d
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AssessmentPerformanceChart: React.FC = () => {
  const { state } = useApp();
  const submissions = Object.values(state.assessmentSubmissions);

  return (
    <div className="bg-white border border-[#E0DCD3] rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-start gap-2">
          <Award className="w-4 h-4 text-[#E7826D] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#292929]">
              Assessment Performance
            </h3>
            <p className="text-[11px] text-[#736E65]">Saturday 3-Hour Exam Results</p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#D66F5A] shrink-0">
          {submissions.length} Submitted
        </span>
      </div>

      {submissions.length === 0 ? (
        <div className="h-32 flex flex-col items-center justify-center text-[#736E65] text-xs text-center border border-dashed border-[#D5D0C7] rounded-xl p-4 bg-[#FAF8F5]">
          <FileText className="w-5 h-5 text-[#292929] mb-1.5 opacity-80" />
          <p className="font-bold text-[#292929]">No preparation activity yet.</p>
          <p className="text-[11px] text-[#78716C] mt-0.5 leading-snug">
            Start your first weekly assessment on Saturday to see your scores here.
          </p>
        </div>
      ) : (
        <div className="space-y-2 pt-1">
          {submissions.slice(0, 5).map(sub => (
            <div key={sub.weekNumber} className="flex items-center justify-between text-xs py-1.5 border-b border-[#EAE5DC] last:border-b-0">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[#292929]">Week {sub.weekNumber}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${sub.passed ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'}`}>
                  {sub.passed ? 'PASSED' : 'REVISION NEEDED'}
                </span>
              </div>
              <span className="font-mono font-bold text-[#292929] tabular-nums">
                {sub.score} / {sub.maxScore} ({sub.percentage}%)
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
