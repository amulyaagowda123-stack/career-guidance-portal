import { ArrowRight, CalendarClock, CheckCircle2 } from 'lucide-react';
import {
  APTITUDE_EXAMS,
  COURSE_ALERTS,
  PLACEMENT_RECORDS,
  PORTAL_IMAGES,
  SCHOLARSHIP_ALERTS,
} from '../data/portalData';
import { PortalSection } from '../types/portal';
import { EditorialImage } from './EditorialImage';

interface OverviewSectionProps {
  onNavigate: (section: PortalSection) => void;
  onLaunchSimulator: () => void;
}

export function OverviewSection({
  onNavigate,
  onLaunchSimulator,
}: OverviewSectionProps) {
  const urgentScholarships = [...SCHOLARSHIP_ALERTS]
    .sort((a, b) => a.daysRemaining - b.daysRemaining)
    .slice(0, 4);

  const pillars = [
    {
      index: '01',
      title: 'Aptitude Tests & Simulator',
      description:
        'Detailed syllabus breakdowns, scoring scales, and timed multi-domain practice simulations across GRE, GATE, GMAT, CAT, SAT, and LSAT.',
      metric: `${APTITUDE_EXAMS.length} Exam Tracks`,
      image: PORTAL_IMAGES.aptitudeDesk,
      alt: 'Analytical workbook and drafting instruments for aptitude preparation',
      actionLabel: 'Open Aptitude Hub',
      target: 'aptitude' as PortalSection,
    },
    {
      index: '02',
      title: 'Course & Scholarship Alerts',
      description:
        'Live deadline tracking, full-funding criteria, and document checklists for international fellowships and accredited technical cohorts.',
      metric: `${SCHOLARSHIP_ALERTS.length + COURSE_ALERTS.length} Active Alerts`,
      image: PORTAL_IMAGES.scholarshipCourtyard,
      alt: 'University sandstone and glass courtyard for scholarship opportunities',
      actionLabel: 'Browse All Alerts',
      target: 'alerts' as PortalSection,
    },
    {
      index: '03',
      title: 'Placement Intelligence',
      description:
        'Verified compensation quartiles, hiring timelines, selection rounds, and role-specific interview preparation blueprints.',
      metric: `${PLACEMENT_RECORDS.length} Recruiting Tracks`,
      image: PORTAL_IMAGES.placementStudio,
      alt: 'Modern architectural engineering studio briefing room',
      actionLabel: 'Explore Placements',
      target: 'placements' as PortalSection,
    },
  ];

  const summaryStrip = [
    {
      value: `${APTITUDE_EXAMS.length}`,
      label: 'Standardized Aptitude Exams',
      detail: 'Syllabus weights & test windows',
      target: 'aptitude' as PortalSection,
    },
    {
      value: `${SCHOLARSHIP_ALERTS.length}`,
      label: 'Active Scholarship Grants',
      detail: 'Merit & research funding alerts',
      target: 'alerts' as PortalSection,
    },
    {
      value: `${COURSE_ALERTS.length}`,
      label: 'Accredited Career Courses',
      detail: 'Hybrid, online & funded cohorts',
      target: 'alerts' as PortalSection,
    },
    {
      value: `${PLACEMENT_RECORDS.reduce((acc, r) => acc + r.offersLastCycle, 0)}+`,
      label: 'Tracked Placement Offers',
      detail: 'Median packages & round guides',
      target: 'placements' as PortalSection,
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 md:py-14">
      {/* Split-Column Editorial Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500">
              2026 – 2027 Academic &amp; Placement Cycle
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl leading-[1.12] [text-wrap:balance]">
              Clarity for every exam, fellowship, and career placement ahead.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              Meridian consolidates standardized aptitude test structures, real-time course and
              scholarship deadlines, and transparent campus-to-industry placement benchmarks in one
              structured academic reference.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onLaunchSimulator}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>Launch Practice Aptitude Test</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>View Scholarship Deadlines</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <EditorialImage
            src={PORTAL_IMAGES.heroLibrary}
            alt="Students and academic advisors reviewing career folios inside a sunlit university library pavilion"
            caption="Fig. 1 — University career advising commons and structured reference library."
            aspectClassName="aspect-[16/10] lg:h-full lg:aspect-auto"
            className="h-full"
          />
        </div>
      </section>

      {/* Full-Width 4-Column Summary Strip */}
      <section
        aria-label="Portal directory metrics"
        className="mt-10 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4"
      >
        {summaryStrip.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onNavigate(item.target)}
            className="group flex cursor-pointer flex-col items-start p-6 text-left transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700"
          >
            <span className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {item.value}
            </span>
            <span className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-blue-700">
              {item.label}
            </span>
            <span className="mt-0.5 text-xs text-slate-500">{item.detail}</span>
          </button>
        ))}
      </section>

      {/* Three Core Guidance Pillars */}
      <section className="mt-16">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Portal Modules
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Navigate directly to curated exam guides, funding alerts, or hiring benchmarks.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {pillars.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
            >
              <div>
                <EditorialImage
                  src={pillar.image}
                  alt={pillar.alt}
                  aspectClassName="aspect-[4/3]"
                />
                <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span className="font-mono tabular-nums">{pillar.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{pillar.metric}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate(pillar.target)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  <span>{pillar.actionLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Urgent Deadlines Briefing */}
      <section className="mt-16 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Immediate Scholarship &amp; Fellowship Deadlines
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Time-sensitive awards ordered by remaining submission window.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            <span>All Scholarships &amp; Courses</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-slate-200">
          {urgentScholarships.map((item) => {
            const isClosing = item.status === 'Closing Soon';
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 py-5 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{item.provider}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.country}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.stream}</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{item.awardValue}</p>
                </div>

                <div className="flex flex-wrap items-center gap-6 shrink-0">
                  <div className="text-left md:text-right">
                    <div className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {item.deadline}
                    </div>
                    <div
                      className={`mt-0.5 inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
                        isClosing ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {isClosing ? (
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {item.status} ({item.daysRemaining}d left)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('alerts')}
                    className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Review Checklist
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
