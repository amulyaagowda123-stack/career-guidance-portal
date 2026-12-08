import { useMemo, useState } from 'react';
import { Bookmark, Search } from 'lucide-react';
import { PLACEMENT_RECORDS, SECTOR_BENCHMARKS } from '../data/portalData';
import { PlacementSector } from '../types/portal';

interface PlacementsSectionProps {
  savedPlacementIds: string[];
  onTogglePlacement: (id: string) => void;
}

const SECTORS: PlacementSector[] = [
  'All',
  'Software & AI',
  'Core Engineering',
  'Consulting & Finance',
  'Product & Design',
];

export function PlacementsSection({
  savedPlacementIds,
  onTogglePlacement,
}: PlacementsSectionProps) {
  const [selectedSector, setSelectedSector] = useState<PlacementSector>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState<string>(PLACEMENT_RECORDS[0].id);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PLACEMENT_RECORDS.filter((rec) => {
      const matchSector = selectedSector === 'All' || rec.sector === selectedSector;
      const matchQuery =
        !q ||
        rec.company.toLowerCase().includes(q) ||
        rec.roleTrack.toLowerCase().includes(q) ||
        rec.location.toLowerCase().includes(q);
      return matchSector && matchQuery;
    });
  }, [selectedSector, searchQuery]);

  const activeRecord =
    filteredRecords.find((r) => r.id === selectedRecordId) ??
    filteredRecords[0] ??
    PLACEMENT_RECORDS[0];

  const maxChartValue = 50; // Scale reference for LPA comparison

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium tracking-wide text-slate-500">
          Recruiting Intelligence &amp; Compensation Benchmarks
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
          Placement Information &amp; Selection Blueprints
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Explore sector compensation quartiles, hiring timelines, eligibility cutoffs, and
          round-by-round preparation checklists across leading campus and graduate recruiters.
        </p>
      </div>

      {/* Sector Compensation Visualization */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Sector Compensation &amp; Placement Rate Benchmarks
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Annualized package comparison (LPA equivalent) and cohort placement conversion.
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 bg-blue-700" aria-hidden="true" />
              Median Package
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 bg-slate-300" aria-hidden="true" />
              Top Quartile
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {SECTOR_BENCHMARKS.map((item) => {
            const medianWidth = Math.min(100, (item.medianPackageNumeric / maxChartValue) * 100);
            const topWidth = Math.min(100, (item.topQuartileNumeric / maxChartValue) * 100);
            return (
              <div key={item.sector} className="space-y-2">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-900">{item.sector}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    Median {item.medianPackageNumeric.toFixed(1)} · Top {item.topQuartileNumeric.toFixed(1)}{' '}
                    {item.unitLabel} · {item.placementRatePercent}% placed
                  </span>
                </div>
                <div className="relative h-5 w-full overflow-hidden rounded-sm bg-slate-100">
                  <div
                    className="absolute inset-y-0 left-0 bg-slate-300"
                    style={{ width: `${topWidth}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 bg-blue-700"
                    style={{ width: `${medianWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {SECTORS.map((sector) => (
            <button
              key={sector}
              type="button"
              onClick={() => setSelectedSector(sector)}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedSector === sector
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {sector}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, role, location..."
            aria-label="Search placement records"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Placement Table + Selection Blueprint */}
      {filteredRecords.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-900">
            No placement tracks match your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedSector('All');
              setSearchQuery('');
            }}
            className="mt-4 cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Recruiter Directory Table */}
          <div className="self-start overflow-x-auto rounded-xl border border-slate-200 bg-white lg:col-span-7">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Organization &amp; Role</th>
                  <th className="px-4 py-3">Window</th>
                  <th className="px-4 py-3 text-right">Median</th>
                  <th className="px-4 py-3 text-right">Offers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRecords.map((rec) => {
                  const isSelected = activeRecord.id === rec.id;
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => setSelectedRecordId(rec.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{rec.company}</div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {rec.roleTrack} · {rec.location}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">
                        {rec.hiringWindow}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {rec.medianNumericLpa.toFixed(1)} LPA
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap font-mono text-xs text-slate-600 tabular-nums">
                        {rec.offersLastCycle}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Selection Process & Prep Blueprint */}
          <aside className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs text-slate-500">
                  {activeRecord.sector} · {activeRecord.location}
                </p>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">
                  {activeRecord.company}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-blue-700">
                  {activeRecord.roleTrack}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onTogglePlacement(activeRecord.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  savedPlacementIds.includes(activeRecord.id)
                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    savedPlacementIds.includes(activeRecord.id)
                      ? 'fill-blue-700 text-blue-700'
                      : ''
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {savedPlacementIds.includes(activeRecord.id) ? 'Saved' : 'Save'}
                </span>
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-4 border-b border-slate-200 pb-4 text-xs">
              <div>
                <dt className="text-slate-500">Median Compensation</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {activeRecord.medianPackage}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Top Quartile</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {activeRecord.topQuartilePackage}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Eligibility Cutoff</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {activeRecord.eligibilityCriteria}
                </dd>
              </div>
            </dl>

            <div className="mt-5 space-y-5">
              <div>
                <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                  Selection Rounds
                </h4>
                <ol className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {activeRecord.selectionRounds.map((round, index) => (
                    <li key={round} className="flex gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                        0{index + 1}.
                      </span>
                      <span>{round}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                  Aptitude &amp; Assessment Focus
                </h4>
                <ul className="mt-2 space-y-1 text-sm text-slate-700">
                  {activeRecord.aptitudeFocus.map((topic) => (
                    <li key={topic}>• {topic}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                  Candidate Preparation Checklist
                </h4>
                <ul className="mt-2 space-y-1 text-sm text-slate-700">
                  {activeRecord.prepChecklist.map((step) => (
                    <li key={step}>• {step}</li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
