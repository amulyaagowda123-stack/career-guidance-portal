import { useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Search,
} from 'lucide-react';
import { COURSE_ALERTS, SCHOLARSHIP_ALERTS } from '../data/portalData';
import { AlertStatus, AlertStream } from '../types/portal';

interface AlertsSectionProps {
  savedScholarshipIds: string[];
  savedCourseIds: string[];
  alertSubscriptions: Exclude<AlertStream, 'All'>[];
  onToggleScholarship: (id: string) => void;
  onToggleCourse: (id: string) => void;
  onToggleSubscription: (stream: Exclude<AlertStream, 'All'>) => void;
}

const STREAMS: AlertStream[] = [
  'All',
  'STEM & AI',
  'Business & Finance',
  'Design & Policy',
  'Healthcare',
];

const STATUS_OPTIONS: ('All' | AlertStatus)[] = ['All', 'Open', 'Closing Soon', 'Upcoming'];

function StatusLabel({ status }: { status: AlertStatus }) {
  if (status === 'Closing Soon') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Closing Soon</span>
      </span>
    );
  }
  if (status === 'Open') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Open</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Upcoming</span>
    </span>
  );
}

export function AlertsSection({
  savedScholarshipIds,
  savedCourseIds,
  alertSubscriptions,
  onToggleScholarship,
  onToggleCourse,
  onToggleSubscription,
}: AlertsSectionProps) {
  const [activeTab, setActiveTab] = useState<'scholarships' | 'courses'>('scholarships');
  const [streamFilter, setStreamFilter] = useState<AlertStream>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AlertStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(SCHOLARSHIP_ALERTS[0].id);

  const filteredScholarships = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SCHOLARSHIP_ALERTS.filter((item) => {
      const matchStream = streamFilter === 'All' || item.stream === streamFilter;
      const matchStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q);
      return matchStream && matchStatus && matchQuery;
    });
  }, [streamFilter, statusFilter, searchQuery]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COURSE_ALERTS.filter((item) => {
      const matchStream = streamFilter === 'All' || item.stream === streamFilter;
      const matchStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.institution.toLowerCase().includes(q);
      return matchStream && matchStatus && matchQuery;
    });
  }, [streamFilter, statusFilter, searchQuery]);

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10">
      {/* Header & Mode Switch */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-500">
            Funding, Fellowships &amp; Continuing Education
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
            Course &amp; Scholarship Alerts
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Track verified submission windows, funding stipends, required documents, and
            accredited cohort deadlines across global institutions.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Alert directory type"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scholarships'}
            onClick={() => {
              setActiveTab('scholarships');
              setExpandedId(SCHOLARSHIP_ALERTS[0].id);
            }}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'scholarships'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Scholarships ({SCHOLARSHIP_ALERTS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'courses'}
            onClick={() => {
              setActiveTab('courses');
              setExpandedId(COURSE_ALERTS[0].id);
            }}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'courses'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Courses &amp; Cohorts ({COURSE_ALERTS.length})
          </button>
        </div>
      </div>

      {/* Alert Subscriptions Bar */}
      <section
        aria-label="Alert stream subscriptions"
        className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center"
      >
        <div className="flex items-start gap-3">
          <Bell className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
          <div>
            <h2 className="font-sans text-sm font-semibold text-slate-900">
              Subscribe to Deadline Alerts
            </h2>
            <p className="text-xs text-slate-500">
              Toggle streams to include their upcoming deadlines in your Saved Digest.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['STEM & AI', 'Business & Finance', 'Design & Policy', 'Healthcare'] as const).map(
            (stream) => {
              const active = alertSubscriptions.includes(stream);
              return (
                <button
                  key={stream}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleSubscription(stream)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {active ? `Subscribed: ${stream}` : `+ ${stream}`}
                </button>
              );
            }
          )}
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="mt-6 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {STREAMS.map((stream) => (
              <button
                key={stream}
                type="button"
                onClick={() => setStreamFilter(stream)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  streamFilter === stream
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {stream}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full xl:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'scholarships'
                ? 'Search scholarship, provider, country...'
                : 'Search course or institution...'
            }
            aria-label="Search alerts"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Results List */}
      <div className="mt-6">
        {activeTab === 'scholarships' ? (
          filteredScholarships.length === 0 ? (
            <EmptyAlertsState
              onReset={() => {
                setStreamFilter('All');
                setStatusFilter('All');
                setSearchQuery('');
              }}
            />
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {filteredScholarships.map((item) => {
                const isExpanded = expandedId === item.id;
                const isSaved = savedScholarshipIds.includes(item.id);
                return (
                  <article key={item.id} className="p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{item.provider}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.country}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.degreeLevel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.stream}</span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-blue-700">
                          {item.awardValue}
                        </p>
                        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                          {item.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 shrink-0">
                        <div className="text-left lg:text-right">
                          <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                            {item.deadline}
                          </div>
                          <div className="mt-1 flex items-center gap-2 lg:justify-end">
                            <StatusLabel status={item.status} />
                            <span className="font-mono text-xs text-slate-500 tabular-nums">
                              ({item.daysRemaining}d)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleScholarship(item.id)}
                            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark scholarship'}
                            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                              isSaved
                                ? 'border-blue-700 bg-blue-50 text-blue-800'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${
                                isSaved ? 'fill-blue-700 text-blue-700' : ''
                              }`}
                              aria-hidden="true"
                            />
                            <span>{isSaved ? 'Saved' : 'Save'}</span>
                          </button>

                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedId(isExpanded ? null : item.id)
                            }
                            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <span>{isExpanded ? 'Hide Criteria' : 'View Criteria'}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2">
                        <div>
                          <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                            Eligibility Requirements
                          </h4>
                          <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                            {item.eligibility.map((req) => (
                              <li key={req}>• {req}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                            Required Application Documents
                          </h4>
                          <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                            {item.documents.map((doc) => (
                              <li key={doc}>• {doc}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )
        ) : filteredCourses.length === 0 ? (
          <EmptyAlertsState
            onReset={() => {
              setStreamFilter('All');
              setStatusFilter('All');
              setSearchQuery('');
            }}
          />
        ) : (
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {filteredCourses.map((course) => {
              const isExpanded = expandedId === course.id;
              const isSaved = savedCourseIds.includes(course.id);
              return (
                <article key={course.id} className="p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{course.institution}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.stream}</span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-blue-700">
                        {course.tuitionOrGrant}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0">
                      <div className="text-left lg:text-right">
                        <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {course.enrollmentDeadline}
                        </div>
                        <div className="mt-1 lg:flex lg:justify-end">
                          <StatusLabel status={course.status} />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleCourse(course.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                            isSaved
                              ? 'border-blue-700 bg-blue-50 text-blue-800'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${
                              isSaved ? 'fill-blue-700 text-blue-700' : ''
                            }`}
                            aria-hidden="true"
                          />
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedId(isExpanded ? null : course.id)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <span>{isExpanded ? 'Hide Syllabus' : 'Syllabus'}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                          Core Modules
                        </h4>
                        <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                          {course.modules.map((mod) => (
                            <li key={mod}>• {mod}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                          Career Outcomes
                        </h4>
                        <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                          {course.outcomes.map((out) => (
                            <li key={out}>• {out}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyAlertsState({ onReset }: { onReset: () => void }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
      <p className="text-base font-medium text-slate-900">
        No alerts match your current filters.
      </p>
      <p className="mt-1 text-sm text-slate-600">
        Try clearing the search query or selecting All streams.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
      >
        Reset Filters
      </button>
    </div>
  );
}
