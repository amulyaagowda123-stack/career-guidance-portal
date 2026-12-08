import { AlertStream, QuizAttempt, SavedState } from '../types/portal';

const STORAGE_KEY = 'meridian_career_portal_v1';

const DEFAULT_STATE: SavedState = {
  scholarshipIds: ['fulbright-2027'],
  courseIds: ['course-ml-systems'],
  placementIds: ['pl-databricks'],
  examIds: ['gre-general'],
  alertSubscriptions: ['STEM & AI'],
  quizHistory: [],
};

export function loadSavedState(): SavedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      scholarshipIds: Array.isArray(parsed.scholarshipIds) ? parsed.scholarshipIds : DEFAULT_STATE.scholarshipIds,
      courseIds: Array.isArray(parsed.courseIds) ? parsed.courseIds : DEFAULT_STATE.courseIds,
      placementIds: Array.isArray(parsed.placementIds) ? parsed.placementIds : DEFAULT_STATE.placementIds,
      examIds: Array.isArray(parsed.examIds) ? parsed.examIds : DEFAULT_STATE.examIds,
      alertSubscriptions: Array.isArray(parsed.alertSubscriptions)
        ? (parsed.alertSubscriptions as Exclude<AlertStream, 'All'>[])
        : DEFAULT_STATE.alertSubscriptions,
      quizHistory: Array.isArray(parsed.quizHistory) ? (parsed.quizHistory as QuizAttempt[]) : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function persistSavedState(state: SavedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function toggleIdInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}
