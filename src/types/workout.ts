export const metricTypes = ["time", "weight", "reps", "distance", "comment", "rpe", "pulse"] as const;

export type MetricType = (typeof metricTypes)[number];

export type MetricDefinition = {
  type: MetricType;
  label: string;
  shortLabel: string;
  unit?: string;
  inputMode: "decimal" | "numeric" | "text";
  placeholder: string;
};

export const metricDefinitions: MetricDefinition[] = [
  { type: "time", label: "Время", shortLabel: "сек", unit: "с", inputMode: "decimal", placeholder: "13.74" },
  { type: "weight", label: "Вес", shortLabel: "кг", unit: "кг", inputMode: "decimal", placeholder: "120" },
  { type: "reps", label: "Повторы", shortLabel: "раз", inputMode: "numeric", placeholder: "5" },
  { type: "distance", label: "Дистанция", shortLabel: "м", unit: "м", inputMode: "decimal", placeholder: "60" },
  { type: "comment", label: "Комментарий", shortLabel: "комм.", inputMode: "text", placeholder: "легко" },
  { type: "rpe", label: "RPE", shortLabel: "RPE", inputMode: "decimal", placeholder: "8" },
  { type: "pulse", label: "Пульс", shortLabel: "уд/м", unit: "уд/м", inputMode: "numeric", placeholder: "156" }
];

export type SetMetricDraft = {
  metricType: MetricType;
  value: string;
  unit?: string;
};

export type WorkoutSetDraft = {
  id: string;
  setNumber: number;
  metrics: SetMetricDraft[];
};

export type ExerciseDraft = {
  id: string;
  name: string;
  orderIndex: number;
  metricTypes: MetricType[];
  sets: WorkoutSetDraft[];
};

export type TrainingSessionDraft = {
  id: string;
  date: string;
  notes: string;
  tags: string[];
  exercises: ExerciseDraft[];
};

export type TrainingSessionSummary = {
  id: string;
  date: string;
  notes: string | null;
  tags: string[];
  exerciseCount: number;
  bestLabel?: string;
};

export type ExerciseLibraryItem = {
  id: string;
  name: string;
  usageCount: number;
  lastUsedAt: string | null;
  defaultMetricTypes: MetricType[];
  defaultSetCount: number;
};

export type SavedSetMetric = {
  id: string;
  metricType: MetricType;
  valueNumber: number | null;
  valueText: string | null;
  unit: string | null;
};

export type SavedWorkoutSet = {
  id: string;
  setNumber: number;
  metrics: SavedSetMetric[];
};

export type SavedExercise = {
  id: string;
  name: string;
  orderIndex: number;
  metricTypes: MetricType[];
  sets: SavedWorkoutSet[];
};

export type TrainingSessionDetails = TrainingSessionSummary & {
  exercises: SavedExercise[];
};

export type AnalyticsPoint = {
  date: string;
  value: number;
  unit: string | null;
};

export type ExerciseAnalytics = {
  exerciseName: string;
  metricType: MetricType;
  points: AnalyticsPoint[];
  bestValue: number | null;
  bestLabel: string | null;
};

export type UserProfile = {
  id: string;
  email: string | null;
  username: string | null;
  avatarUrl: string | null;
};
