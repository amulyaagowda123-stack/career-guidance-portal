import { Download, Trash2 } from 'lucide-react';
import {
  APTITUDE_EXAMS,
  COURSE_ALERTS,
  PLACEMENT_RECORDS,
  SCHOLARSHIP_ALERTS,
} from '../data/portalData';
import { PortalSection, SavedState } from '../types/portal';

interface SavedSectionProps {
  savedState: SavedState;
  onToggleScholarship: (id: string) => void;
  onToggleCourse: (id: string) => void;
  onToggleExam: (id: string) => void;
  onTogglePlacement: (id: string) => void;
  onClearQuizHistory: () => void;
  onNavigate: (section: PortalSection) => void;
}

export function SavedSection({
  savedState,
  onToggleScholarship,
  onToggleCourse,
  onToggleExam,
  onTogglePlacement,
  onClearQuizHistory,
  onNavigate,
}: SavedSectionProps) {
  const savedScholarships = SCHOLARSHIP_ALERTS.filter((s) =>
    savedState.scholarshipIds.includes(s.id)
  );
  const savedCourses = COURSE_ALERTS.filter((c) => savedState.courseIds.includes(c.id));
  const savedExams = APTITUDE_EXAMS.filter((e) => savedState.examIds.includes(e.id));
  const savedPlacements = PLACEMENT_RECORDS.filter((p) =>
    savedState.placementIds.includes(p.id)
  );

  const totalItems =
    savedScholarships.length +
    savedCourses.length +
    savedExams.length +
    savedPlacements.length;

  const handleExportCsv = () => {
    const rows = [
      ['Category', 'Title', 'Organization', 'Deadline_or_Window', 'Details'],
      ...savedScholarships.map((s) => [
        'Scholarship',
        s.title,
        s.provider,
        s.deadline,
        s.awardValue,
      ]),
      ...savedCourses.map((c) => [
        'Course',
        c.title,
        c.institution,
        c.enrollmentDeadline,
        c.tuitionOrGrant,
      ]),
      ...savedExams.map((e) => [
        'Aptitude Exam',
        e.name,
        e.conductingBody,
        e.nextWindow,
        e.scoreScale,
      ]),
      ...savedPlacements.map((p) => [
        'Placement Track',
        `${p.company} - ${p.roleTrack}`,
        p.sector,
        p.hiringWindow,
        p.medianPackage,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'meridian-career-planner.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10">
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-500">
            Personal Tracker &amp; Assessment Log
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Saved Deadlines &amp; Diagnostic History
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Subscribed alert streams:{' '}
            <span className="font-medium text-slate-900">
              {savedState.alertSubscriptions.length > 0
                ? savedState.alertSubscriptions.join(', ')
                : 'None selected'}
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={totalItems === 0}
          onClick={handleExportCsv}
          className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export Saved CSV</span>
        </button>
      </div>

      {totalItems === 0 && savedState.quizHistory.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            Your saved tracker is currently empty.
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            Save aptitude exams, scholarships, or placement tracks to organize your timeline.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="cursor-pointer rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Browse Scholarships &amp; Courses
            </button>
            <button
              type="button"
              onClick={() => onNavigate('aptitude')}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Explore Aptitude Exams
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Saved Items Column */}
          <div className="space-y-6 lg:col-span-7">
            <SavedGroup
              title="Saved Scholarships"
              emptyText="No scholarships saved yet."
              items={savedScholarships.map((s) => ({
                id: s.id,
                title: s.title,
                meta: `${s.provider} · Deadline ${s.deadline}`,
                sub: s.awardValue,
              }))}
              onRemove={onToggleScholarship}
            />

            <SavedGroup
              title="Saved Courses & Cohorts"
              emptyText="No courses saved yet."
              items={savedCourses.map((c) => ({
                id: c.id,
                title: c.title,
                meta: `${c.institution} · ${c.enrollmentDeadline}`,
                sub: c.tuitionOrGrant,
              }))}
              onRemove={onToggleCourse}
            />

            <SavedGroup
              title="Saved Aptitude Exams"
              emptyText="No aptitude exams saved yet."
              items={savedExams.map((e) => ({
                id: e.id,
                title: `${e.code} — ${e.name}`,
                meta: `${e.conductingBody} · ${e.nextWindow}`,
                sub: e.scoreScale,
              }))}
              onRemove={onToggleExam}
            />

            <SavedGroup
              title="Target Placement Tracks"
              emptyText="No placement tracks saved yet."
              items={savedPlacements.map((p) => ({
                id: p.id,
                title: `${p.company} · ${p.roleTrack}`,
                meta: `${p.hiringWindow} · ${p.location}`,
                sub: p.medianPackage,
              }))}
              onRemove={onTogglePlacement}
            />
          </div>

          {/* Right Practice Diagnostic History */}
          <aside className="self-start rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Practice Diagnostic History
              </h2>
              {savedState.quizHistory.length > 0 && (
                <button
                  type="button"
                  onClick={onClearQuizHistory}
                  className="cursor-pointer text-xs font-medium text-slate-500 hover:text-red-700"
                >
                  Clear Log
                </button>
              )}
            </div>

            {savedState.quizHistory.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600">
                  Complete a timed practice diagnostic to view score trends and stream
                  recommendations here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('aptitude')}
                  className="mt-4 cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Open Practice Simulator
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {savedState.quizHistory.map((attempt) => (
                  <div key={attempt.id} className="py-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                        {attempt.score} / {attempt.total} (
                        {Math.round((attempt.score / attempt.total) * 100)}%)
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {attempt.completedAt}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Recommended: {attempt.recommendedStream}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function SavedGroup({
  title,
  emptyText,
  items,
  onRemove,
}: {
  title: string;
  emptyText: string;
  items: { id: string; title: string; meta: string; sub: string }[];
  onRemove: (id: string) => void;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h2 className="font-sans text-base font-semibold text-slate-900">{title}</h2>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">{emptyText}</p>
      ) : (
        <div className="divide-y divide-slate-200">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 py-4"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-0.5 text-xs text-slate-500">{item.meta}</p>
                <p className="mt-1 text-xs font-medium text-blue-700">{item.sub}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${item.title}`}
                onClick={() => onRemove(item.id)}
                className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
