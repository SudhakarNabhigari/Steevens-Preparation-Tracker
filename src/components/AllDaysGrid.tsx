import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ALL_180_DAYS } from '../data/syllabus';
import { EditorialHeroBanner } from './BrandAssets';
import {
  Search,
  ChevronRight,
  ChevronLeft,
  Calendar,
  CalendarDays,
  Code2,
  Cloud,
  Target,
  Lock,
  Database,
  Terminal,
  GitBranch,
  Cpu,
  Shield,
  Layers,
  Trophy,
  Globe,
  CheckCircle2,
  ListChecks
} from 'lucide-react';

const TOPIC_THEMES = [
  { icon: Target, bg: 'from-[#FDF0EB] to-[#F9DFD4]', fg: 'text-[#D66F5A]' },
  { icon: Database, bg: 'from-[#EFF6FF] to-[#DBEAFE]', fg: 'text-[#2563EB]' },
  { icon: Terminal, bg: 'from-[#F5F3FF] to-[#EDE9FE]', fg: 'text-[#7C3AED]' },
  { icon: Cpu, bg: 'from-[#ECFDF5] to-[#D1FAE5]', fg: 'text-[#059669]' },
  { icon: Code2, bg: 'from-[#FFFBEB] to-[#FEF3C7]', fg: 'text-[#D97706]' },
  { icon: Globe, bg: 'from-[#EFF6FF] to-[#E0E7FF]', fg: 'text-[#4F46E5]' },
  { icon: GitBranch, bg: 'from-[#FDF2F8] to-[#FCE7F3]', fg: 'text-[#DB2777]' },
  { icon: Shield, bg: 'from-[#F0FDF4] to-[#DCFCE7]', fg: 'text-[#16A34A]' },
  { icon: Layers, bg: 'from-[#FFF7ED] to-[#FFEDD5]', fg: 'text-[#EA580C]' },
  { icon: Trophy, bg: 'from-[#FEFCE8] to-[#FEF08A]', fg: 'text-[#CA8A04]' }
];

const CARDS_PER_PAGE = 18;

export const AllDaysGrid: React.FC = () => {
  const {
    currentDayNumber,
    isDayUnlocked,
    getDayStatus,
    getDayTaskCompletion,
    setSelectedDayNumber,
    setCurrentPage
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in-progress' | 'incomplete' | 'locked'>('all');
  const [page, setPage] = useState(1);

  const days = ALL_180_DAYS;

  const filteredDays = useMemo(() => {
    return days.filter(day => {
      const status = getDayStatus(day.dayNumber);
      const unlocked = isDayUnlocked(day.dayNumber);

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTopic = day.topic.toLowerCase().includes(query);
        const matchesMod = day.moduleTitle.toLowerCase().includes(query);
        const matchesDay = `day ${day.dayNumber}`.includes(query);
        const matchesSub = unlocked && day.subtopics.some(s => s.toLowerCase().includes(query));
        const matchesOutput = unlocked && day.output.toLowerCase().includes(query);
        if (!matchesTopic && !matchesSub && !matchesOutput && !matchesMod && !matchesDay) return false;
      }

      if (selectedModuleFilter !== 'all' && day.moduleNumber !== selectedModuleFilter) {
        return false;
      }

      if (statusFilter !== 'all') {
        if (statusFilter === 'completed' && status !== 'completed') return false;
        if (statusFilter === 'in-progress' && status !== 'in-progress') return false;
        if (statusFilter === 'incomplete' && status !== 'incomplete') return false;
        if (statusFilter === 'locked' && status !== 'locked') return false;
      }

      return true;
    });
  }, [searchQuery, selectedModuleFilter, statusFilter, getDayStatus, isDayUnlocked, days]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedModuleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDays.length / CARDS_PER_PAGE));
  const clampedPage = Math.min(page, totalPages);
  const paginatedDays = filteredDays.slice(
    (clampedPage - 1) * CARDS_PER_PAGE,
    clampedPage * CARDS_PER_PAGE
  );

  const handleSelectDay = (dayNum: number) => {
    setSelectedDayNumber(dayNum);
    setCurrentPage('today_work');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Sunset Hero Banner matching Screenshot 7 */}
      <EditorialHeroBanner
        titlePrefix="180 DAYS"
        titleAccent="OF PREPARATION SCHEDULE"
        subtitle="Complete daily syllabus breakdown from 23 November 2026 to 21 May 2027."
        icon={<ListChecks className="w-6 h-6" />}
        artwork="desk"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#E5D8CA] text-[11px] font-bold text-[#292929] shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-[#D66F5A]" />
            <span>180 Days Main Plan</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#E5D8CA] text-[11px] font-bold text-[#292929] shadow-2xs">
            <Code2 className="w-3.5 h-3.5 text-[#D66F5A]" />
            <span>DSA in C++ (100 Days)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#E5D8CA] text-[11px] font-bold text-[#292929] shadow-2xs">
            <Cloud className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Azure (100 Days)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#E5D8CA] text-[11px] font-bold text-[#292929] shadow-2xs">
            <Target className="w-3.5 h-3.5 text-[#D66F5A]" />
            <span>Plan · Prepare · Track · Analyze · Achieve</span>
          </span>
        </div>
      </EditorialHeroBanner>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#E0DCD3] rounded-2xl p-3.5 sm:p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics, subtopics, tech terms (e.g. pgvector, BM25, FastAPI, Ragas)..."
            className="w-full pl-10 pr-4 py-2 bg-[#FAF8F5] border border-[#E0DCD3] rounded-full text-xs sm:text-sm text-[#292929] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#E7826D] focus:bg-white transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3.5 py-2 bg-[#FAF8F5] border border-[#E0DCD3] rounded-full text-xs font-semibold text-[#292929] focus:outline-none focus:border-[#E7826D] cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed (Green)</option>
            <option value="in-progress">In Progress (Terracotta)</option>
            <option value="incomplete">Incomplete (Red)</option>
            <option value="locked">Locked (Grey)</option>
          </select>

          <select
            value={selectedModuleFilter}
            onChange={(e) => setSelectedModuleFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="px-3.5 py-2 bg-[#FAF8F5] border border-[#E0DCD3] rounded-full text-xs font-semibold text-[#292929] focus:outline-none focus:border-[#E7826D] cursor-pointer"
          >
            <option value="all">All 13 Modules</option>
            <option value="1">Module 1: Foundations</option>
            <option value="2">Module 2: Frontend &amp; API</option>
            <option value="3">Module 3: Auth &amp; DB</option>
            <option value="4">Module 4: Ingestion &amp; OCR</option>
            <option value="5">Module 5: Chunking &amp; Vectors</option>
            <option value="6">Module 6: Basic RAG Chat</option>
            <option value="7">Module 7: Advanced Retrieval</option>
            <option value="8">Module 8: Evaluation &amp; Tests</option>
            <option value="9">Module 9: Security &amp; Reliability</option>
            <option value="10">Module 10: Observability &amp; Cost</option>
            <option value="11">Module 11: Deployment &amp; CI/CD</option>
            <option value="12">Module 12: Capstone &amp; Handover</option>
            <option value="13">Module 13: Final 12 Days Integration</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs text-[#5A5650] flex flex-wrap items-center justify-between gap-2">
        <span className="scenic-pill-surface px-3.5 py-1.5">
          Showing <strong className="text-[#292929]">{filteredDays.length}</strong> of 180 scheduled days
        </span>
        <span className="scenic-pill-surface px-3.5 py-1.5 font-mono text-[#D66F5A] font-bold flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5" />
          <span>Current: Day {currentDayNumber}</span>
        </span>
      </div>

      {/* 3-Column Illustrated Day Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedDays.map(day => {
          const status = getDayStatus(day.dayNumber);
          const { completed, total, percentage } = getDayTaskCompletion(day.dayNumber);
          const isCurrent = day.dayNumber === currentDayNumber;
          const theme = TOPIC_THEMES[(day.dayNumber - 1) % TOPIC_THEMES.length];
          const ThemeIcon = theme.icon;

          let cardBorder = 'border-[#E0DCD3] hover:border-[#292929]/30';
          let statusBadge = 'bg-stone-100 text-stone-600 border border-stone-200';
          let statusLabel = status.replace('-', ' ').toUpperCase();

          if (status === 'completed') {
            cardBorder = 'border-emerald-300 hover:border-emerald-500';
            statusBadge = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
          } else if (status === 'in-progress') {
            cardBorder = 'border-[#E7826D]/60 hover:border-[#E7826D]';
            statusBadge = 'bg-[#FDF0EB] text-[#D66F5A] border border-[#F3C8B2]';
          } else if (status === 'incomplete') {
            cardBorder = 'border-rose-300 hover:border-rose-400';
            statusBadge = 'bg-rose-50 text-rose-700 border border-rose-200';
          } else if (status === 'locked') {
            statusLabel = 'LOCKED';
          } else {
            statusLabel = 'NOT STARTED';
          }

          return (
            <div
              key={day.dayNumber}
              onClick={() => handleSelectDay(day.dayNumber)}
              className={`bg-white border rounded-2xl p-4 flex gap-3.5 transition-all cursor-pointer hover:shadow-md shadow-xs ${cardBorder} ${
                isCurrent ? 'ring-2 ring-[#E7826D]' : ''
              }`}
            >
              {/* Left Topic Illustration Tile */}
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.bg} border border-black/5 flex items-center justify-center shrink-0 self-start mt-1 shadow-2xs`}
              >
                <ThemeIcon className={`w-7 h-7 ${theme.fg}`} />
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <CalendarDays className="w-3.5 h-3.5 text-[#D66F5A] shrink-0" />
                      <span className="font-extrabold text-[#292929]">Day {day.dayNumber}</span>
                      <span className="text-[11px] text-[#78716C]">({day.dayOfWeek.slice(0, 3)})</span>
                    </div>

                    <span className={`inline-flex items-center gap-1 text-[9.5px] font-extrabold px-2 py-0.5 rounded-full ${statusBadge}`}>
                      {status === 'locked' && <Lock className="w-2.5 h-2.5" />}
                      {status === 'completed' && <CheckCircle2 className="w-2.5 h-2.5" />}
                      <span>{statusLabel}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] mt-1">
                    <span className="font-mono font-bold text-[#D66F5A]">{day.dateString}</span>
                    <span className="text-[#A8A29E]">·</span>
                    <span className="text-[#5A5650]">{day.targetHours}h study target</span>
                  </div>

                  <h3 className="text-sm font-extrabold text-[#292929] line-clamp-1 mt-1">
                    {day.topic}
                  </h3>
                  <p className="text-[11px] text-[#78716C] line-clamp-1 mt-0.5">
                    {status === 'locked'
                      ? `Module ${day.moduleNumber}: ${day.moduleTitle}`
                      : day.subtopics.join(' · ')}
                  </p>
                </div>

                {/* Card Footer */}
                <div className="pt-2 border-t border-[#EAE3D8] flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#5A5650] tabular-nums shrink-0">
                    {completed}/{total} tasks ({percentage}%)
                  </span>
                  <div className="flex-1 h-1.5 bg-[#EFEAE2] rounded-full overflow-hidden max-w-[70px]">
                    <div
                      className="h-full bg-[#E7826D] rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-[#D66F5A] flex items-center gap-0.5 font-bold shrink-0">
                    <span>View Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-2">
          <button
            type="button"
            disabled={clampedPage <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-full bg-white border border-[#E0DCD3] hover:bg-[#FAF8F5] disabled:opacity-35 flex items-center justify-center cursor-pointer text-[#292929]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setPage(pageNum)}
              className={`w-8 h-8 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                pageNum === clampedPage
                  ? 'bg-[#E7826D] text-white shadow-sm'
                  : 'bg-white border border-[#E0DCD3] text-[#5A5650] hover:bg-[#FAF8F5]'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={clampedPage >= totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="w-8 h-8 rounded-full bg-white border border-[#E0DCD3] hover:bg-[#FAF8F5] disabled:opacity-35 flex items-center justify-center cursor-pointer text-[#292929]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
