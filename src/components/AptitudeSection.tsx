import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { APTITUDE_EXAMS, APTITUDE_QUIZ_QUESTIONS, PORTAL_IMAGES } from '../data/portalData';
import { ExamStream, QuizAttempt, QuizDomain } from '../types/portal';
import { EditorialImage } from './EditorialImage';

interface AptitudeSectionProps {
  initialMode: 'directory' | 'simulator';
  onModeChange: (mode: 'directory' | 'simulator') => void;
  savedExamIds: string[];
  onToggleSaveExam: (id: string) => void;
  onSaveQuizAttempt: (attempt: QuizAttempt) => void;
}

const STREAMS: ExamStream[] = [
  'All',
  'Engineering & Tech',
  'Management',
  'Global Grad',
  'Civil & Law',
];

const QUIZ_DURATION_SECONDS = 600; // 10 minutes

function recommendCareerStream(
  domainScores: Record<QuizDomain, { correct: number; total: number }>
): string {
  const quantRatio = domainScores.Quantitative.correct / domainScores.Quantitative.total;
  const logicRatio = domainScores.Logical.correct / domainScores.Logical.total;
  const verbalRatio = domainScores.Verbal.correct / domainScores.Verbal.total;
  const dataRatio =
    domainScores['Data Interpretation'].correct / domainScores['Data Interpretation'].total;

  if (quantRatio >= 0.5 && dataRatio >= 0.5 && logicRatio >= 0.5) {
    return 'Quantitative Engineering, Data Science & Management Consulting (GRE / GATE / GMAT)';
  }
  if (verbalRatio >= 0.5 && logicRatio >= 0.5) {
    return 'Law, Public Policy & Strategic Management (LSAT / CAT / GRE)';
  }
  if (quantRatio >= 0.5 || dataRatio >= 0.5) {
    return 'Applied Analytics, Quantitative Finance & STEM Research (GATE / GRE / SAT)';
  }
  return 'Foundational Quantitative & Verbal Reasoning Builder Track';
}

export function AptitudeSection({
  initialMode,
  onModeChange,
  savedExamIds,
  onToggleSaveExam,
  onSaveQuizAttempt,
}: AptitudeSectionProps) {
  const [selectedStream, setSelectedStream] = useState<ExamStream>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExamId, setSelectedExamId] = useState<string>(APTITUDE_EXAMS[0].id);

  // Simulator State
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(QUIZ_DURATION_SECONDS);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APTITUDE_EXAMS.filter((exam) => {
      const matchesStream = selectedStream === 'All' || exam.stream === selectedStream;
      const matchesQuery =
        !q ||
        exam.name.toLowerCase().includes(q) ||
        exam.code.toLowerCase().includes(q) ||
        exam.conductingBody.toLowerCase().includes(q) ||
        exam.targetCareers.some((c) => c.toLowerCase().includes(q));
      return matchesStream && matchesQuery;
    });
  }, [selectedStream, searchQuery]);

  const activeExam =
    filteredExams.find((e) => e.id === selectedExamId) ??
    filteredExams[0] ??
    APTITUDE_EXAMS[0];

  const handleFinalizeQuiz = () => {
    const domainScores: Record<QuizDomain, { correct: number; total: number }> = {
      Quantitative: { correct: 0, total: 0 },
      Logical: { correct: 0, total: 0 },
      Verbal: { correct: 0, total: 0 },
      'Data Interpretation': { correct: 0, total: 0 },
    };

    let totalCorrect = 0;
    for (const q of APTITUDE_QUIZ_QUESTIONS) {
      domainScores[q.domain].total += 1;
      if (answers[q.id] === q.correctIndex) {
        domainScores[q.domain].correct += 1;
        totalCorrect += 1;
      }
    }

    const attempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      completedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      score: totalCorrect,
      total: APTITUDE_QUIZ_QUESTIONS.length,
      durationSeconds: QUIZ_DURATION_SECONDS - secondsLeft,
      domainScores,
      recommendedStream: recommendCareerStream(domainScores),
    };

    setLastAttempt(attempt);
    setQuizSubmitted(true);
    setQuizStarted(false);
    onSaveQuizAttempt(attempt);
  };

  useEffect(() => {
    if (!quizStarted || quizSubmitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quizStarted, quizSubmitted]);

  useEffect(() => {
    if (quizStarted && !quizSubmitted && secondsLeft === 0) {
      handleFinalizeQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, quizStarted, quizSubmitted]);

  const startFreshQuiz = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(QUIZ_DURATION_SECONDS);
    setQuizSubmitted(false);
    setLastAttempt(null);
    setQuizStarted(true);
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const currentQuestion = APTITUDE_QUIZ_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10">
      {/* Header & Mode Switch */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-500">
            Standardized Assessments &amp; Diagnostics
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
            Aptitude Test Directory &amp; Practice Simulator
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Inspect official exam patterns, section weightages, and testing windows, or take an
            8-question multi-domain diagnostic test with timed scoring.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Aptitude workspace view"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={initialMode === 'directory'}
            onClick={() => onModeChange('directory')}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
              initialMode === 'directory'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Exam Directory
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={initialMode === 'simulator'}
            onClick={() => onModeChange('simulator')}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
              initialMode === 'simulator'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Practice Simulator
          </button>
        </div>
      </div>

      {initialMode === 'directory' ? (
        <div className="mt-8">
          {/* Filters Row */}
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
              {STREAMS.map((stream) => (
                <button
                  key={stream}
                  type="button"
                  onClick={() => setSelectedStream(stream)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    selectedStream === stream
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {stream}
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
                placeholder="Search exam, body, or career..."
                aria-label="Search aptitude exams"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          {filteredExams.length === 0 ? (
            <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-base font-medium text-slate-900">
                No aptitude exams match your filter.
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Clear the search keyword or switch back to All streams.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedStream('All');
                  setSearchQuery('');
                }}
                className="mt-4 cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left Exam List */}
              <div className="divide-y divide-slate-200 self-start overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-5">
                {filteredExams.map((exam) => {
                  const isSelected = activeExam.id === exam.id;
                  const isSaved = savedExamIds.includes(exam.id);
                  return (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => setSelectedExamId(exam.id)}
                      className={`flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition-colors duration-150 ${
                        isSelected ? 'bg-slate-50' : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-blue-700">
                            {exam.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{exam.stream}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {exam.durationMinutes} min
                          </span>
                        </div>
                        <div className="mt-1 text-base font-semibold text-slate-900">
                          {exam.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {exam.conductingBody} · Next window: {exam.nextWindow}
                        </div>
                      </div>
                      {isSaved && (
                        <Bookmark
                          className="h-4 w-4 shrink-0 fill-blue-700 text-blue-700"
                          aria-label="Saved exam"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right Detailed Syllabus Specification */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 md:p-8 lg:col-span-7">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="font-mono font-semibold text-blue-700">
                        {activeExam.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeExam.conductingBody}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeExam.mode}</span>
                    </div>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                      {activeExam.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSaveExam(activeExam.id)}
                    className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                      savedExamIds.includes(activeExam.id)
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        savedExamIds.includes(activeExam.id) ? 'fill-blue-700 text-blue-700' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {savedExamIds.includes(activeExam.id) ? 'Saved to Tracker' : 'Save Exam'}
                    </span>
                  </button>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-slate-700">
                  {activeExam.summary}
                </p>

                {/* Key Exam Specs Grid */}
                <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-slate-200 py-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Score Scale</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {activeExam.scoreScale}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Duration &amp; Fee</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {activeExam.durationMinutes} min · {activeExam.fee}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Next Testing Window</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900">
                      {activeExam.nextWindow}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Registration Cutoff</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900">
                      {activeExam.registrationDeadline}
                    </dd>
                  </div>
                </dl>

                {/* Syllabus Section Breakdown */}
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Section Weightage &amp; Syllabus Topics
                  </h3>
                  <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200">
                    {activeExam.sections.map((section) => (
                      <div key={section.title} className="p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="text-sm font-semibold text-slate-900">
                            {section.title}
                          </h4>
                          <span className="font-mono text-xs text-slate-500 tabular-nums">
                            {section.weight}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {section.topics.join(' · ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Eligibility & Target Careers */}
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Eligibility
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {activeExam.eligibility}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Primary Career Pathways
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm text-slate-700">
                      {activeExam.targetCareers.map((career) => (
                        <li key={career}>• {career}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Interactive Timed Practice Simulator */
        <div className="mt-8">
          {!quizStarted && !quizSubmitted && (
            <div className="grid grid-cols-1 items-stretch gap-8 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-12 md:p-8">
              <div className="flex flex-col justify-between md:col-span-7">
                <div>
                  <p className="font-mono text-xs font-medium text-blue-700">
                    8 Questions · 10:00 Timed Diagnostic
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                    Multi-Domain Career Aptitude Benchmark
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Evaluate your readiness across Quantitative Reasoning, Logical Deduction,
                    Verbal Comprehension, and Data Interpretation. Upon submission, your
                    section breakdown and recommended exam stream are saved to your local
                    history.
                  </p>

                  <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-slate-500">Quantitative</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        2 Questions
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Logical</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        2 Questions
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Verbal</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        2 Questions
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Data Interp.</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        2 Questions
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={startFreshQuiz}
                    className="cursor-pointer rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800"
                  >
                    Start Timed Diagnostic
                  </button>
                </div>
              </div>

              <div className="md:col-span-5">
                <EditorialImage
                  src={PORTAL_IMAGES.aptitudeDesk}
                  alt="Prepared analytical desk for aptitude practice"
                  aspectClassName="aspect-[4/3] md:h-full md:aspect-auto"
                  className="h-full"
                />
              </div>
            </div>
          )}

          {quizStarted && !quizSubmitted && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left Question Stage */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 md:p-8 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="font-mono font-semibold text-blue-700 tabular-nums">
                      Question {currentIdx + 1} of {APTITUDE_QUIZ_QUESTIONS.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentQuestion.domain}</span>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${
                      secondsLeft <= 60 ? 'text-amber-700' : 'text-slate-900'
                    }`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>{formatTimer(secondsLeft)}</span>
                  </div>
                </div>

                <p className="mt-6 text-base leading-relaxed font-medium text-slate-900">
                  {currentQuestion.prompt}
                </p>

                <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = answers[currentQuestion.id] === idx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQuestion.id]: idx,
                          }))
                        }
                        className={`flex w-full cursor-pointer items-center gap-3.5 rounded-lg border px-4 py-3.5 text-left text-sm transition-colors duration-150 ${
                          isSelected
                            ? 'border-blue-700 bg-blue-50/70 font-medium text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                            isSelected
                              ? 'border-blue-700 bg-blue-700 text-white'
                              : 'border-slate-300 text-slate-500'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <div className="flex items-center gap-3">
                    {currentIdx < APTITUDE_QUIZ_QUESTIONS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIdx((i) =>
                            Math.min(APTITUDE_QUIZ_QUESTIONS.length - 1, i + 1)
                          )
                        }
                        className="cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleFinalizeQuiz}
                        className="cursor-pointer rounded-lg bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        Submit Diagnostic
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Question Navigator Deck */}
              <aside className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
                <h3 className="text-sm font-semibold text-slate-900">Question Palette</h3>
                <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                  {answeredCount} of {APTITUDE_QUIZ_QUESTIONS.length} answered
                </p>

                <div className="mt-5 grid grid-cols-4 gap-2">
                  {APTITUDE_QUIZ_QUESTIONS.map((q, idx) => {
                    const isAnswered = answers[q.id] !== undefined;
                    const isCurrent = idx === currentIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`cursor-pointer rounded-lg border py-2.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                          isCurrent
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : isAnswered
                            ? 'border-slate-300 bg-slate-100 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 border-t border-slate-200 pt-5">
                  <button
                    type="button"
                    onClick={handleFinalizeQuiz}
                    className="w-full cursor-pointer rounded-lg border border-blue-700 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    Finish &amp; Score Now
                  </button>
                </div>
              </aside>
            </div>
          )}

          {quizSubmitted && lastAttempt && (
            <div className="space-y-8">
              <div className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
                <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-center">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Diagnostic Complete · Saved to History
                    </p>
                    <h2 className="mt-1 text-3xl font-semibold text-slate-900 tabular-nums">
                      Score: {lastAttempt.score} / {lastAttempt.total}{' '}
                      <span className="font-mono text-lg font-normal text-slate-500">
                        ({Math.round((lastAttempt.score / lastAttempt.total) * 100)}%)
                      </span>
                    </h2>
                    <p className="mt-2 text-sm text-slate-700">
                      Recommended Pathway:{' '}
                      <span className="font-semibold text-blue-700">
                        {lastAttempt.recommendedStream}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={startFreshQuiz}
                    className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retake Diagnostic</span>
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {(Object.keys(lastAttempt.domainScores) as QuizDomain[]).map((domain) => {
                    const stats = lastAttempt.domainScores[domain];
                    const pct = Math.round((stats.correct / stats.total) * 100);
                    return (
                      <div
                        key={domain}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                      >
                        <div className="text-xs font-medium text-slate-500">{domain}</div>
                        <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                          {stats.correct} / {stats.total}{' '}
                          <span className="text-xs font-normal text-slate-500">({pct}%)</span>
                        </div>
                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-200">
                          <div
                            className="h-full bg-blue-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Answer Review */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
                <h3 className="text-lg font-semibold text-slate-900">
                  Detailed Solution Review
                </h3>
                <div className="mt-4 divide-y divide-slate-200">
                  {APTITUDE_QUIZ_QUESTIONS.map((q, idx) => {
                    const userChoice = answers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div key={q.id} className="py-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-medium text-slate-500 tabular-nums">
                            Q{idx + 1} · {q.domain}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isCorrect ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {isCorrect ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-medium text-slate-900">{q.prompt}</p>
                        <div className="mt-2 text-xs text-slate-600">
                          Your answer:{' '}
                          <span className="font-medium text-slate-900">
                            {userChoice !== undefined ? q.options[userChoice] : 'Skipped'}
                          </span>{' '}
                          · Correct answer:{' '}
                          <span className="font-semibold text-emerald-700">
                            {q.options[q.correctIndex]}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          Explanation: {q.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
