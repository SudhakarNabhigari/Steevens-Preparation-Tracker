import React, { useState } from 'react';
import { useApp, NavigationPage } from '../context/AppContext';
import { UI_ARTWORK, LaurelBookCrest } from './BrandAssets';
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarDays,
  Calendar,
  Award,
  TrendingUp,
  FileText,
  History,
  Settings,
  LogOut,
  Timer,
  Play,
  Pause,
  Menu,
  X,
  FileUp,
  RefreshCw,
  Check,
  Library,
  AlertTriangle,
  Code2,
  Cloud,
  Sparkles,
  UserCheck,
  Eye,
  EyeOff
} from 'lucide-react';

export const BackgroundViewToggle: React.FC<{ variant?: 'dark' | 'light' }> = ({ variant = 'dark' }) => {
  const { backgroundView, toggleBackgroundView } = useApp();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={backgroundView}
      onClick={toggleBackgroundView}
      title={backgroundView ? 'Disable Background View (Restore Solid Cards)' : 'Enable Background View (Transparent Glass UI)'}
      className={`group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all duration-200 cursor-pointer shrink-0 select-none ${
        backgroundView
          ? 'bg-[#E7826D]/25 border-[#E7826D] text-white shadow-[0_0_12px_rgba(231,130,109,0.4)] hover:bg-[#E7826D]/35'
          : variant === 'dark'
          ? 'bg-[#171615]/85 border-white/20 text-[#EAE5DC] hover:border-[#E7826D]/75 hover:text-white'
          : 'bg-white/90 border-[#E0DCD3] text-[#292929] hover:border-[#E7826D]'
      }`}
    >
      {backgroundView ? (
        <Eye className="w-3.5 h-3.5 text-[#E7826D] shrink-0 transition-transform duration-200 group-hover:scale-110" />
      ) : (
        <EyeOff className="w-3.5 h-3.5 text-[#C2BEB5] group-hover:text-[#E7826D] shrink-0 transition-colors duration-200" />
      )}
      <span className="hidden md:inline whitespace-nowrap">Background View</span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-3.5 w-6 shrink-0 items-center rounded-full transition-colors duration-200 ${
          backgroundView ? 'bg-[#E7826D]' : 'bg-[#57534E]'
        }`}
      >
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
            backgroundView ? 'translate-x-3' : 'translate-x-0.5'
          }`}
        />
      </span>
    </button>
  );
};

export const SidebarNavigation: React.FC<{
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ mobileOpen, onCloseMobile }) => {
  const { currentPage, setCurrentPage } = useApp();

  const navItems: { id: NavigationPage; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home_dashboard', label: 'Home Dashboard', icon: LayoutDashboard },
    { id: 'today_work', label: 'Main Plan (180d)', icon: CalendarCheck },
    { id: 'dsa_track', label: 'DSA in C++ (100d)', icon: Code2 },
    { id: 'azure_track', label: 'Azure (100d)', icon: Cloud },
    { id: 'preparation_calendar', label: 'Calendar', icon: Calendar },
    { id: 'all_days', label: '180 Days List', icon: CalendarDays },
    { id: 'weekly_assessments', label: 'Assessments', icon: Award },
    { id: 'weekly_progress', label: 'Weekly Progress', icon: TrendingUp },
    { id: 'daily_ai_resources', label: 'AI Resources', icon: Sparkles },
    { id: 'resource_library', label: 'Resource Library', icon: Library },
    { id: 'doubt_notebook', label: 'Doubt Notebook', icon: AlertTriangle },
    { id: 'roadmap_pdf', label: 'Roadmap PDF', icon: FileUp },
    { id: 'original_roadmap', label: 'Original Roadmap', icon: FileText },
    { id: 'study_history', label: 'Study History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleSelect = (page: NavigationPage) => {
    setCurrentPage(page);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="relative h-full w-[228px] bg-[#161514] text-[#F3EFE6] flex flex-col overflow-hidden border-r border-[#2E2925] select-none">
      {/* Sunset landscape backdrop anchored at bottom, fading upward smoothly */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 z-0 overflow-hidden">
        <img
          src={UI_ARTWORK.sunsetSidebar}
          alt=""
          className="w-full h-full object-cover object-bottom opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#161514] via-[#161514]/55 to-transparent" />
      </div>

      {/* Brand Crest Header */}
      <div className="relative z-10 px-4 pt-5 pb-3 text-center">
        <button
          type="button"
          onClick={() => handleSelect('home_dashboard')}
          className="w-full flex flex-col items-center cursor-pointer group focus:outline-none"
        >
          <LaurelBookCrest className="w-14 h-10 mb-1 transition-transform group-hover:scale-105" />
          <span className="text-lg font-extrabold tracking-wide text-white leading-none">
            STEEVEN&apos;S
          </span>
          <span className="text-[11px] font-medium text-[#E0DCD3] mt-0.5 tracking-wide">
            Preparation Tracker
          </span>
          {/* Warm Glowing Arc Underline */}
          <svg viewBox="0 0 180 14" className="w-40 h-3 mt-1.5" aria-hidden="true">
            <defs>
              <linearGradient id="crestArc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E7826D" stopOpacity="0" />
                <stop offset="50%" stopColor="#F59E6C" stopOpacity="1" />
                <stop offset="100%" stopColor="#E7826D" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M8 10 Q90 1 172 10" stroke="url(#crestArc)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="relative z-10 flex-1 overflow-y-auto sidebar-scroll px-3 py-1 space-y-1">
        {navItems.map(item => {
          const isActive = currentPage === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[12.5px] transition-all cursor-pointer text-left ${
                isActive
                  ? 'bg-gradient-to-r from-[#F4977E] via-[#F7AC8F] to-[#FCC39F] text-[#1A1918] font-bold shadow-[0_4px_14px_rgba(231,130,109,0.45)]'
                  : 'text-[#EAE5DC]/90 hover:text-white hover:bg-white/10 font-medium'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#1A1918]' : 'text-[#D6CEC2]'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sunset Breathing Space */}
      <div className="relative z-10 h-20 shrink-0 pointer-events-none" />
    </div>
  );

  return (
    <>
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:block w-[228px] shrink-0 sticky top-0 h-screen z-30">
        {sidebarBody}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl flex">
            {sidebarBody}
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="absolute top-3 right-3 z-20 p-1.5 rounded-lg bg-black/40 text-white hover:bg-black/70 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const Navigation: React.FC<{ onOpenMobileMenu?: () => void }> = ({ onOpenMobileMenu }) => {
  const {
    state,
    setCurrentPage,
    activeTimer,
    pauseTimer,
    resumeTimer,
    logout,
    resetGuestPreview,
    saveStatus,
    testModeEnabled,
    testModeDate,
    setSimulationMode
  } = useApp();

  const [mobileInlineOpen, setMobileInlineOpen] = useState(false);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isOwner = state.role === 'owner';

  const timerTrackLabel =
    activeTimer.trackId === 'dsa' ? 'DSA' : activeTimer.trackId === 'azure' ? 'AZURE' : 'MAIN';

  return (
    <header className="sticky top-0 z-30 bg-[#1B1918] text-[#F3EFE6] border-b border-[#342C26] shadow-md">
      {/* Guest Mode Persistent Banner */}
      {!isOwner && (
        <div className="bg-[#181716] border-b border-[#332E2A] px-4 sm:px-6 py-1.5 text-xs text-[#E0DCD3] flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E7826D] animate-pulse shrink-0" />
            <span className="font-semibold text-[#F3EFE6]">
              GUEST PREVIEW / TEMPORARY STUDY MODE — Your changes stay in this isolated preview and never affect Steeven.
            </span>
          </div>
          <button
            onClick={resetGuestPreview}
            className="px-2.5 py-1 rounded-md bg-[#292929] hover:bg-[#383838] border border-[#525252] text-[#F3EFE6] font-semibold flex items-center gap-1.5 cursor-pointer text-[11px] transition-colors shrink-0"
          >
            <RefreshCw className="w-3 h-3 text-[#E7826D]" />
            <span>RESET PREVIEW</span>
          </button>
        </div>
      )}

      {/* Ephemeral TEST MODE Banner */}
      {isOwner && testModeEnabled && (
        <div className="bg-[#382E25] border-b border-[#E7826D]/40 px-4 sm:px-6 py-1.5 text-xs text-[#F3EFE6] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-[#E7826D] text-[#292929] font-extrabold text-[10px] tracking-wider uppercase">
              TEST MODE
            </span>
            <span>
              Schedule Preview Date:{' '}
              {testModeDate
                ? new Date(testModeDate).toLocaleDateString('en-US', {
                    timeZone: 'Asia/Kolkata',
                    dateStyle: 'full'
                  })
                : '23 November 2026'}{' '}
              · Production IST locks & saved progress remain protected.
            </span>
          </div>
          <button
            onClick={() => setSimulationMode(false)}
            className="hover:underline text-[#E7826D] font-semibold ml-4 cursor-pointer shrink-0"
          >
            Exit Test Mode
          </button>
        </div>
      )}

      {/* Panoramic Dusk Forest & Sunset Top Bar */}
      <div className="relative px-4 sm:px-6 h-16 flex items-center justify-between gap-3 overflow-hidden">
        {/* Background panoramic illustration */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <img
            src={UI_ARTWORK.sunsetHeader}
            alt=""
            className="w-full h-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A1816]/95 via-[#1A1816]/45 to-[#1A1816]/95" />
        </div>

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (onOpenMobileMenu) onOpenMobileMenu();
              else setMobileInlineOpen(!mobileInlineOpen);
            }}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#F3EFE6] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => setCurrentPage('home_dashboard')}
            className="flex items-center gap-3 text-left group cursor-pointer focus:outline-none min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F4977E] to-[#D66F5A] text-[#1A1816] flex items-center justify-center font-extrabold text-sm shadow-md font-mono shrink-0">
              180
            </div>
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-extrabold tracking-tight text-white truncate block">
                {state.sharedSettings?.preparationTitle || "STEEVEN'S 180-DAY PREPARATION TRACKER"}
              </span>
              <span className="text-[11px] text-[#E0DCD3]/90 hidden sm:block truncate">
                {state.sharedSettings?.studyScheduleBannerNote ||
                  'Main (180d) · DSA in C++ (100d) · Azure (100d) · Asia/Kolkata'}
              </span>
            </div>
          </button>
        </div>

        <div className="relative z-10 flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Save Status Pill */}
          <div className="hidden sm:flex items-center">
            {saveStatus === 'saving' && (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#292929]/90 border border-[#E7826D]/50 text-[#FDBA94] text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E7826D] animate-ping" />
                <span>Saving...</span>
              </span>
            )}
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16A34A] text-white text-xs font-bold shadow-sm">
                <Check className="w-3.5 h-3.5" />
                <span>Saved</span>
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold">
                Save local
              </span>
            )}
          </div>

          {/* Active Study Timer Readout */}
          {activeTimer.isActive && (
            <div className="flex items-center gap-2 px-2.5 py-1 bg-[#171615]/90 border border-[#E7826D]/50 rounded-full">
              <Timer className="w-3.5 h-3.5 text-[#E7826D] animate-pulse" />
              <span className="text-[10px] font-bold text-[#E7826D]">{timerTrackLabel}</span>
              <span className="font-mono text-xs font-semibold text-[#F3EFE6] tabular-nums">
                {formatTime(activeTimer.remainingSeconds)}
              </span>
              {activeTimer.isPaused ? (
                <button
                  onClick={resumeTimer}
                  className="p-0.5 hover:text-[#E7826D] text-[#C2BEB5] cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                </button>
              ) : (
                <button
                  onClick={pauseTimer}
                  className="p-0.5 hover:text-[#E7826D] text-[#C2BEB5] cursor-pointer"
                >
                  <Pause className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Global Background View Toggle */}
          <BackgroundViewToggle />

          {/* User Role Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#171615]/85 border border-[#E7826D]/45 text-xs shadow-sm">
            <UserCheck className="w-3.5 h-3.5 text-[#E7826D] hidden sm:block" />
            {isOwner ? (
              <span className="font-semibold text-[#F3EFE6] whitespace-nowrap">Steeven — Owner</span>
            ) : (
              <span className="font-semibold text-[#F4977E] whitespace-nowrap">Guest — Preview</span>
            )}
          </div>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="p-2 text-[#E0DCD3] hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl transition-colors cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
