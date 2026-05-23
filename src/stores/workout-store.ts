"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ExerciseDraft,
  ExerciseLibraryItem,
  MetricType,
  TrainingSessionDraft,
  TrainingSessionSummary,
  metricDefinitions
} from "@/types/workout";
import { isoToday } from "@/lib/utils";
import { fetchExerciseLibrary, fetchTrainingSummaries, saveTrainingSession } from "@/lib/supabase/api";

const uid = () => crypto.randomUUID();

function makeSet(setNumber: number, metricTypes: MetricType[]) {
  return {
    id: uid(),
    setNumber,
    metrics: metricTypes.map((metricType) => ({
      metricType,
      value: "",
      unit: metricDefinitions.find((item) => item.type === metricType)?.unit
    }))
  };
}

function makeExercise(orderIndex: number, name = ""): ExerciseDraft {
  const metricTypes: MetricType[] = ["time", "comment"];
  return {
    id: uid(),
    name,
    orderIndex,
    metricTypes,
    sets: [makeSet(1, metricTypes)]
  };
}

function makeDraft(): TrainingSessionDraft {
  return {
    id: uid(),
    date: isoToday(),
    notes: "",
    tags: [],
    exercises: [makeExercise(0)]
  };
}

type WorkoutState = {
  draft: TrainingSessionDraft;
  sessions: TrainingSessionSummary[];
  library: ExerciseLibraryItem[];
  isSaving: boolean;
  isLoadingCloud: boolean;
  lastSavedCloud: boolean | null;
  cloudError: string | null;
  loadCloudData: () => Promise<void>;
  setDate: (date: string) => void;
  setNotes: (notes: string) => void;
  setTags: (rawTags: string) => void;
  addExercise: (name?: string) => void;
  removeExercise: (exerciseId: string) => void;
  updateExerciseName: (exerciseId: string, name: string) => void;
  toggleMetric: (exerciseId: string, metricType: MetricType) => void;
  setSetCount: (exerciseId: string, count: number) => void;
  updateMetricValue: (exerciseId: string, setId: string, metricType: MetricType, value: string) => void;
  saveDraft: () => Promise<void>;
  resetDraft: () => void;
};

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      draft: makeDraft(),
      sessions: [
        { id: "demo-1", date: isoToday(), notes: "Скорость + техника барьеров", tags: ["спринт"], exerciseCount: 3, bestLabel: "60м 7.21" },
        { id: "demo-2", date: "2026-05-21", notes: "Силовая без отказа", tags: ["зал"], exerciseCount: 4, bestLabel: "Присед 145кг" }
      ],
      library: [
        { id: "lib-1", name: "60м с барьерами", usageCount: 12, lastUsedAt: "2026-05-21", defaultMetricTypes: ["time", "comment"], defaultSetCount: 4 },
        { id: "lib-2", name: "Стартовые выходы", usageCount: 9, lastUsedAt: "2026-05-20", defaultMetricTypes: ["distance", "time"], defaultSetCount: 6 },
        { id: "lib-3", name: "Присед", usageCount: 7, lastUsedAt: "2026-05-18", defaultMetricTypes: ["weight", "reps", "rpe"], defaultSetCount: 5 },
        { id: "lib-4", name: "Ускорения", usageCount: 14, lastUsedAt: "2026-05-17", defaultMetricTypes: ["distance", "time", "comment"], defaultSetCount: 6 }
      ],
      isSaving: false,
      isLoadingCloud: false,
      lastSavedCloud: null,
      cloudError: null,
      loadCloudData: async () => {
        set({ isLoadingCloud: true, cloudError: null });
        try {
          const [sessions, library] = await Promise.all([fetchTrainingSummaries(), fetchExerciseLibrary()]);
          set(() => ({
            isLoadingCloud: false,
            sessions,
            library
          }));
        } catch (error) {
          set({
            isLoadingCloud: false,
            cloudError: error instanceof Error ? error.message : "Не удалось загрузить данные Supabase"
          });
        }
      },
      setDate: (date) => set((state) => ({ draft: { ...state.draft, date } })),
      setNotes: (notes) => set((state) => ({ draft: { ...state.draft, notes } })),
      setTags: (rawTags) =>
        set((state) => ({
          draft: {
            ...state.draft,
            tags: rawTags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          }
        })),
      addExercise: (name = "") =>
        set((state) => ({
          draft: {
            ...state.draft,
            exercises: [...state.draft.exercises, makeExercise(state.draft.exercises.length, name)]
          }
        })),
      removeExercise: (exerciseId) =>
        set((state) => ({
          draft: {
            ...state.draft,
            exercises: state.draft.exercises.filter((exercise) => exercise.id !== exerciseId)
          }
        })),
      updateExerciseName: (exerciseId, name) =>
        set((state) => ({
          draft: {
            ...state.draft,
            exercises: state.draft.exercises.map((exercise) => (exercise.id === exerciseId ? { ...exercise, name } : exercise))
          }
        })),
      toggleMetric: (exerciseId, metricType) =>
        set((state) => ({
          draft: {
            ...state.draft,
            exercises: state.draft.exercises.map((exercise) => {
              if (exercise.id !== exerciseId) return exercise;
              const nextMetricTypes = exercise.metricTypes.includes(metricType)
                ? exercise.metricTypes.filter((item) => item !== metricType)
                : [...exercise.metricTypes, metricType];
              const safeMetricTypes = nextMetricTypes.length > 0 ? nextMetricTypes : exercise.metricTypes;
              return {
                ...exercise,
                metricTypes: safeMetricTypes,
                sets: exercise.sets.map((setItem) => makeSet(setItem.setNumber, safeMetricTypes))
              };
            })
          }
        })),
      setSetCount: (exerciseId, count) =>
        set((state) => ({
          draft: {
            ...state.draft,
            exercises: state.draft.exercises.map((exercise) => {
              if (exercise.id !== exerciseId) return exercise;
              return {
                ...exercise,
                sets: Array.from({ length: Math.max(1, Math.min(count, 12)) }, (_, index) => makeSet(index + 1, exercise.metricTypes))
              };
            })
          }
        })),
      updateMetricValue: (exerciseId, setId, metricType, value) =>
        set((state) => ({
          draft: {
            ...state.draft,
            exercises: state.draft.exercises.map((exercise) =>
              exercise.id === exerciseId
                ? {
                    ...exercise,
                    sets: exercise.sets.map((setItem) =>
                      setItem.id === setId
                        ? {
                            ...setItem,
                            metrics: setItem.metrics.map((metric) =>
                              metric.metricType === metricType ? { ...metric, value } : metric
                            )
                          }
                        : setItem
                    )
                  }
                : exercise
            )
          }
        })),
      saveDraft: async () => {
        const draft = get().draft;
        set({ isSaving: true, cloudError: null });
        try {
          const result = await saveTrainingSession(draft);
          set((state) => ({
            isSaving: false,
            lastSavedCloud: result.cloud,
            sessions: [
              {
                id: result.id,
                date: draft.date,
                notes: draft.notes || null,
                tags: draft.tags,
                exerciseCount: draft.exercises.length,
                bestLabel: draft.exercises[0]?.name
              },
              ...state.sessions
            ],
            library: [
              ...draft.exercises
                .filter((exercise) => exercise.name.trim())
                .map((exercise) => ({
                  id: exercise.id,
                  name: exercise.name,
                  usageCount: 1,
                  lastUsedAt: new Date().toISOString(),
                  defaultMetricTypes: exercise.metricTypes,
                  defaultSetCount: exercise.sets.length
                })),
              ...state.library.filter((item) => !draft.exercises.some((exercise) => exercise.name === item.name))
            ],
            draft: makeDraft()
          }));
        } catch (error) {
          set({
            isSaving: false,
            cloudError: error instanceof Error ? error.message : "Не удалось сохранить тренировку"
          });
          throw error;
        }
      },
      resetDraft: () => set({ draft: makeDraft(), lastSavedCloud: null })
    }),
    {
      name: "track-journal-store",
      partialize: (state) => ({ draft: state.draft, sessions: state.sessions, library: state.library })
    }
  )
);
