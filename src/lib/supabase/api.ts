import { createClient } from "./client";
import type {
  ExerciseAnalytics,
  ExerciseLibraryItem,
  MetricType,
  SavedExercise,
  TrainingSessionDetails,
  TrainingSessionDraft,
  TrainingSessionSummary,
  UserProfile
} from "@/types/workout";

type InsertResult = { data: { id: string }; error: Error | null };
type MutationResult = { error: Error | null };
type SessionSelectRow = {
  id: string;
  date: string;
  notes: string | null;
  tags: string[] | null;
  exercises: { id: string }[] | null;
};
type LibrarySelectRow = {
  id: string;
  name: string;
  usage_count: number;
  last_used_at: string | null;
  default_metric_types: string[] | null;
  default_set_count: number | null;
};
type MetricRow = {
  id: string;
  metric_type: string;
  value_number: number | null;
  value_text: string | null;
  unit: string | null;
};
type SetRow = {
  id: string;
  set_number: number;
  set_metrics: MetricRow[] | null;
};
type ExerciseRow = {
  id: string;
  name: string;
  order_index: number;
  metric_types: string[] | null;
  sets: SetRow[] | null;
};
type SessionDetailsRow = Omit<SessionSelectRow, "exercises"> & {
  exercises: ExerciseRow[] | null;
};
type AnalyticsExerciseRow = ExerciseRow & {
  training_sessions: { date: string } | null;
};
type ProfileRow = {
  id: string;
  username: string | null;
  avatar_url: string | null;
};
type ListResult = { data: SessionSelectRow[] | null; error: Error | null };
type LibraryListResult = { data: LibrarySelectRow[] | null; error: Error | null };
type DetailResult = { data: SessionDetailsRow | null; error: Error | null };
type AnalyticsResult = { data: AnalyticsExerciseRow[] | null; error: Error | null };
type ProfileResult = { data: ProfileRow | null; error: Error | null };
type LooseBuilder = {
  insert: (values: unknown, options?: unknown) => LooseBuilder;
  upsert: (values: unknown, options?: unknown) => Promise<MutationResult>;
  select: (columns?: string) => LooseBuilder;
  single: () => Promise<InsertResult>;
  eq: (column: string, value: unknown) => LooseBuilder;
  order: (column: string, options?: unknown) => LooseBuilder;
  limit: (count: number) => Promise<ListResult>;
};

function table(supabase: NonNullable<ReturnType<typeof createClient>>, name: string) {
  const from = supabase.from.bind(supabase) as unknown as (tableName: string) => LooseBuilder;
  return from(name);
}

function toNumber(value: string) {
  const normalized = value.replace(",", ".").trim();
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function getCurrentUserId() {
  const supabase = createClient();
  if (!supabase) return null;

  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function fetchUserProfile(): Promise<UserProfile | null> {
  const supabase = createClient();
  if (!supabase) return null;

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const query = table(supabase, "profiles").select("id,username,avatar_url").eq("id", user.id).single() as unknown as Promise<ProfileResult>;
  const { data } = await query;

  return {
    id: user.id,
    email: user.email ?? null,
    username: data?.username ?? user.user_metadata?.username ?? null,
    avatarUrl: data?.avatar_url ?? null
  };
}

export async function saveTrainingSession(draft: TrainingSessionDraft) {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  if (!supabase || !userId) {
    return { id: draft.id, cloud: false };
  }

  const { data: session, error: sessionError } = await table(supabase, "training_sessions")
    .insert({
      user_id: userId,
      date: draft.date,
      notes: draft.notes || null,
      tags: draft.tags
    })
    .select("id")
    .single();

  if (sessionError) throw sessionError;

  for (const exercise of draft.exercises) {
    const { data: exerciseRow, error: exerciseError } = await table(supabase, "exercises")
      .insert({
        session_id: session.id,
        name: exercise.name,
        order_index: exercise.orderIndex,
        metric_types: exercise.metricTypes
      })
      .select("id")
      .single();

    if (exerciseError) throw exerciseError;

    await table(supabase, "exercise_library").upsert(
      {
        user_id: userId,
        name: exercise.name,
        usage_count: 1,
        last_used_at: new Date().toISOString(),
        default_metric_types: exercise.metricTypes,
        default_set_count: exercise.sets.length
      },
      { onConflict: "user_id,name", ignoreDuplicates: false }
    );

    for (const set of exercise.sets) {
      const { data: setRow, error: setError } = await table(supabase, "sets")
        .insert({ exercise_id: exerciseRow.id, set_number: set.setNumber })
        .select("id")
        .single();

      if (setError) throw setError;

      const metrics = set.metrics
        .filter((metric) => metric.value.trim().length > 0)
        .map((metric) => {
          const valueNumber = metric.metricType === "comment" ? null : toNumber(metric.value);
          return {
            set_id: setRow.id,
            metric_type: metric.metricType,
            value_number: valueNumber,
            value_text: valueNumber === null ? metric.value : null,
            unit: metric.unit ?? null
          };
        });

      if (metrics.length > 0) {
        const metricsInsert = table(supabase, "set_metrics").insert(metrics) as unknown as Promise<MutationResult>;
        const { error: metricsError } = await metricsInsert;
        if (metricsError) throw metricsError;
      }
    }
  }

  return { id: session.id, cloud: true };
}

export async function fetchTrainingSummaries(): Promise<TrainingSessionSummary[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  if (!supabase || !userId) return [];

  const { data, error } = await table(supabase, "training_sessions")
    .select("id,date,notes,tags,exercises(id)")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .limit(30);

  if (error) throw error;

  return (data ?? []).map((session) => ({
    id: session.id,
    date: session.date,
    notes: session.notes,
    tags: session.tags ?? [],
    exerciseCount: session.exercises?.length ?? 0
  }));
}

function mapExercise(exercise: ExerciseRow): SavedExercise {
  return {
    id: exercise.id,
    name: exercise.name,
    orderIndex: exercise.order_index,
    metricTypes: (exercise.metric_types ?? []) as MetricType[],
    sets: (exercise.sets ?? [])
      .slice()
      .sort((a, b) => a.set_number - b.set_number)
      .map((setItem) => ({
        id: setItem.id,
        setNumber: setItem.set_number,
        metrics: (setItem.set_metrics ?? []).map((metric) => ({
          id: metric.id,
          metricType: metric.metric_type as MetricType,
          valueNumber: metric.value_number,
          valueText: metric.value_text,
          unit: metric.unit
        }))
      }))
  };
}

export async function fetchTrainingSessionDetails(id: string): Promise<TrainingSessionDetails | null> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  if (!supabase || !userId) return null;

  const query = table(supabase, "training_sessions")
    .select(
      "id,date,notes,tags,exercises(id,name,order_index,metric_types,sets(id,set_number,set_metrics(id,metric_type,value_number,value_text,unit)))"
    )
    .eq("user_id", userId)
    .eq("id", id)
    .single() as unknown as Promise<DetailResult>;

  const { data, error } = await query;
  if (error) throw error;
  if (!data) return null;

  const exercises = (data.exercises ?? []).slice().sort((a, b) => a.order_index - b.order_index).map(mapExercise);

  return {
    id: data.id,
    date: data.date,
    notes: data.notes,
    tags: data.tags ?? [],
    exerciseCount: exercises.length,
    exercises
  };
}

export async function fetchExerciseLibrary(): Promise<ExerciseLibraryItem[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  if (!supabase || !userId) return [];

  const query = table(supabase, "exercise_library")
    .select("id,name,usage_count,last_used_at,default_metric_types,default_set_count")
    .eq("user_id", userId)
    .order("usage_count", { ascending: false })
    .limit(50) as unknown as Promise<LibraryListResult>;
  const { data, error } = await query;

  if (error) throw error;

  return (data ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    usageCount: item.usage_count,
    lastUsedAt: item.last_used_at,
    defaultMetricTypes: (item.default_metric_types ?? ["time", "comment"]) as MetricType[],
    defaultSetCount: item.default_set_count ?? 1
  }));
}

export async function fetchExerciseAnalytics(exerciseName: string, metricType: MetricType): Promise<ExerciseAnalytics> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  if (!supabase || !userId || !exerciseName) {
    return { exerciseName, metricType, points: [], bestValue: null, bestLabel: null };
  }

  const query = table(supabase, "exercises")
    .select("id,name,order_index,metric_types,training_sessions!inner(date,user_id),sets(id,set_number,set_metrics(id,metric_type,value_number,value_text,unit))")
    .eq("name", exerciseName)
    .eq("training_sessions.user_id", userId)
    .order("order_index", { ascending: true })
    .limit(200) as unknown as Promise<AnalyticsResult>;

  const { data, error } = await query;
  if (error) throw error;

  const points = (data ?? [])
    .flatMap((exercise) =>
      (exercise.sets ?? []).flatMap((setItem) =>
        (setItem.set_metrics ?? [])
          .filter((metric) => metric.metric_type === metricType && metric.value_number !== null)
          .map((metric) => ({
            date: exercise.training_sessions?.date ?? "",
            value: metric.value_number ?? 0,
            unit: metric.unit
          }))
      )
    )
    .filter((point) => point.date)
    .sort((a, b) => a.date.localeCompare(b.date));

  const lowerIsBetter = metricType === "time";
  const bestValue =
    points.length === 0
      ? null
      : points.reduce((best, point) => (lowerIsBetter ? Math.min(best, point.value) : Math.max(best, point.value)), points[0].value);

  return {
    exerciseName,
    metricType,
    points,
    bestValue,
    bestLabel: bestValue === null ? null : `${bestValue}${points.find((point) => point.value === bestValue)?.unit ?? ""}`
  };
}
