import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navigation, SidebarNavigation } from './components/Navigation';
import { LoginScreen } from './components/LoginScreen';
import { LockScreen } from './components/LockScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { TodayWorkPage } from './components/TodayWorkPage';
import { TrackPreparationPage } from './components/TrackPreparationPage';
import { AllDaysGrid } from './components/AllDaysGrid';
import { WeeklyAssessmentsPage } from './components/WeeklyAssessmentsPage';
import { WeeklyProgressPage } from './components/WeeklyProgressPage';
import { OriginalRoadmapPage } from './components/OriginalRoadmapPage';
import { RoadmapPdfPage } from './components/RoadmapPdfPage';
import { StudyHistoryPage } from './components/StudyHistoryPage';
import { SettingsPage } from './components/SettingsPage';
import { SmartTimerModal } from './components/SmartTimerModal';
import { ResourceLibraryPage } from './components/ResourceLibraryPage';
import { DoubtNotebookPage } from './components/DoubtNotebookPage';
import { PreparationCalendarPage } from './components/PreparationCalendarPage';
import { DailyAiResourcesPage } from './components/DailyAiResourcesPage';
import { RelaunchScreen } from './components/RelaunchScreen';
import { MasterScenicBackground } from './components/BrandAssets';
import { BookOpen, Calendar } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    state,
    currentPage,
    userRole,
    isPreparationLocked,
    ownerRelaunchTransitionReady
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!state.isAuthenticated) {
    return <LoginScreen />;
  }

  if (userRole === 'owner' && (isPreparationLocked || !ownerRelaunchTransitionReady)) {
    return <RelaunchScreen />;
  }

  const renderCurrentView = () => {
    switch (currentPage) {
      case 'lock_screen':
        return <LockScreen />;
      case 'home_dashboard':
        return <HomeDashboard />;
      case 'today_work':
        return <TodayWorkPage />;
      case 'dsa_track':
        return <TrackPreparationPage trackId="dsa" />;
      case 'azure_track':
        return <TrackPreparationPage trackId="azure" />;
      case 'preparation_calendar':
        return <PreparationCalendarPage />;
      case 'all_days':
        return <AllDaysGrid />;
      case 'weekly_assessments':
        return <WeeklyAssessmentsPage />;
      case 'weekly_progress':
        return <WeeklyProgressPage />;
      case 'daily_ai_resources':
        return <DailyAiResourcesPage />;
      case 'resource_library':
        return <ResourceLibraryPage />;
      case 'doubt_notebook':
        return <DoubtNotebookPage />;
      case 'roadmap_pdf':
        return <RoadmapPdfPage />;
      case 'original_roadmap':
        return <OriginalRoadmapPage />;
      case 'study_history':
        return <StudyHistoryPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <HomeDashboard />;
    }
  };

  const hasStickyBottomTimerBar =
    currentPage === 'today_work' || currentPage === 'dsa_track' || currentPage === 'azure_track';

  return (
    <div className="min-h-screen text-[#292929] flex font-sans relative">
      <MasterScenicBackground />

      <SidebarNavigation
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen relative z-10">
        <Navigation onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className={`relative z-10 flex-1 ${hasStickyBottomTimerBar ? 'pb-24' : 'pb-12'}`}>
          {renderCurrentView()}
        </main>
        <SmartTimerModal />

        <footer className="relative z-10 border-t border-[#E0DCD3] bg-[#FAF8F5]/92 backdrop-blur-xs py-4 px-4 sm:px-6 text-xs text-[#78716C]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-semibold text-[#292929] flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-[#E7826D] shrink-0" />
              <span>
                STEEVEN&apos;S 180-DAY PREPARATION TRACKER · Main (180d) · DSA in C++ (100d) · Azure (100d)
              </span>
            </span>
            <span className="font-mono flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#E7826D] shrink-0" />
              <span>23 November 2026 – 21 May 2027 · Asia/Kolkata (IST)</span>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
