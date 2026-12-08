/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AlertsSection } from './components/AlertsSection';
import { AptitudeSection } from './components/AptitudeSection';
import { OverviewSection } from './components/OverviewSection';
import { PlacementsSection } from './components/PlacementsSection';
import { SavedSection } from './components/SavedSection';
import { TopBar } from './components/TopBar';
import { AlertStream, PortalSection, QuizAttempt, SavedState } from './types/portal';
import { loadSavedState, persistSavedState, toggleIdInList } from './utils/storage';

export default function App() {
  const [activeSection, setActiveSection] = useState<PortalSection>('overview');
  const [aptitudeMode, setAptitudeMode] = useState<'directory' | 'simulator'>('directory');
  const [savedState, setSavedState] = useState<SavedState>(() => loadSavedState());

  useEffect(() => {
    persistSavedState(savedState);
  }, [savedState]);

  const navigateTo = (section: PortalSection) => {
    setActiveSection(section);
    if (section === 'aptitude') {
      setAptitudeMode('directory');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchSimulator = () => {
    setActiveSection('aptitude');
    setAptitudeMode('simulator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleScholarship = (id: string) => {
    setSavedState((prev) => ({
      ...prev,
      scholarshipIds: toggleIdInList(prev.scholarshipIds, id),
    }));
  };

  const handleToggleCourse = (id: string) => {
    setSavedState((prev) => ({
      ...prev,
      courseIds: toggleIdInList(prev.courseIds, id),
    }));
  };

  const handleToggleExam = (id: string) => {
    setSavedState((prev) => ({
      ...prev,
      examIds: toggleIdInList(prev.examIds, id),
    }));
  };

  const handleTogglePlacement = (id: string) => {
    setSavedState((prev) => ({
      ...prev,
      placementIds: toggleIdInList(prev.placementIds, id),
    }));
  };

  const handleToggleSubscription = (stream: Exclude<AlertStream, 'All'>) => {
    setSavedState((prev) => {
      const exists = prev.alertSubscriptions.includes(stream);
      return {
        ...prev,
        alertSubscriptions: exists
          ? prev.alertSubscriptions.filter((s) => s !== stream)
          : [...prev.alertSubscriptions, stream],
      };
    });
  };

  const handleSaveQuizAttempt = (attempt: QuizAttempt) => {
    setSavedState((prev) => ({
      ...prev,
      quizHistory: [attempt, ...prev.quizHistory].slice(0, 15),
    }));
  };

  const handleClearQuizHistory = () => {
    setSavedState((prev) => ({
      ...prev,
      quizHistory: [],
    }));
  };

  const savedCount =
    savedState.scholarshipIds.length +
    savedState.courseIds.length +
    savedState.examIds.length +
    savedState.placementIds.length;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeSection={activeSection}
        onNavigate={navigateTo}
        onLaunchSimulator={launchSimulator}
        savedCount={savedCount}
      />

      <main className="flex-1">
        {activeSection === 'overview' && (
          <OverviewSection
            onNavigate={navigateTo}
            onLaunchSimulator={launchSimulator}
          />
        )}

        {activeSection === 'aptitude' && (
          <AptitudeSection
            initialMode={aptitudeMode}
            onModeChange={setAptitudeMode}
            savedExamIds={savedState.examIds}
            onToggleSaveExam={handleToggleExam}
            onSaveQuizAttempt={handleSaveQuizAttempt}
          />
        )}

        {activeSection === 'alerts' && (
          <AlertsSection
            savedScholarshipIds={savedState.scholarshipIds}
            savedCourseIds={savedState.courseIds}
            alertSubscriptions={savedState.alertSubscriptions}
            onToggleScholarship={handleToggleScholarship}
            onToggleCourse={handleToggleCourse}
            onToggleSubscription={handleToggleSubscription}
          />
        )}

        {activeSection === 'placements' && (
          <PlacementsSection
            savedPlacementIds={savedState.placementIds}
            onTogglePlacement={handleTogglePlacement}
          />
        )}

        {activeSection === 'saved' && (
          <SavedSection
            savedState={savedState}
            onToggleScholarship={handleToggleScholarship}
            onToggleCourse={handleToggleCourse}
            onToggleExam={handleToggleExam}
            onTogglePlacement={handleTogglePlacement}
            onClearQuizHistory={handleClearQuizHistory}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-6 py-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-sm font-semibold text-slate-900">
              Meridian
            </span>
            <span aria-hidden="true">·</span>
            <span>Career Guidance &amp; Academic Information Portal</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigateTo('aptitude')}
              className="cursor-pointer hover:text-slate-900"
            >
              Aptitude Tests
            </button>
            <button
              type="button"
              onClick={() => navigateTo('alerts')}
              className="cursor-pointer hover:text-slate-900"
            >
              Scholarships &amp; Courses
            </button>
            <button
              type="button"
              onClick={() => navigateTo('placements')}
              className="cursor-pointer hover:text-slate-900"
            >
              Placements
            </button>
            <button
              type="button"
              onClick={() => navigateTo('saved')}
              className="cursor-pointer hover:text-slate-900"
            >
              Saved Tracker
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
