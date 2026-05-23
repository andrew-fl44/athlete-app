"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useWorkoutStore } from "@/stores/workout-store";
import { MetricType, metricDefinitions } from "@/types/workout";
import { cn } from "@/lib/utils";

const metricShortcuts: MetricType[] = ["time", "distance", "weight", "reps", "rpe", "pulse", "comment"];

export function WorkoutForm() {
  const router = useRouter();
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [tagInput, setTagInput] = useState("");
  const {
    draft,
    library,
    isSaving,
    lastSavedCloud,
    cloudError,
    setDate,
    setNotes,
    setTags,
    addExercise,
    removeExercise,
    updateExerciseName,
    toggleMetric,
    setSetCount,
    updateMetricValue,
    saveDraft
  } = useWorkoutStore();

  const suggestions = useMemo(() => library.slice().sort((a, b) => b.usageCount - a.usageCount), [library]);

  async function save() {
    try {
      await saveDraft();
      router.push("/");
    } catch {
      return;
    }
  }

  function focusNext(currentKey: string) {
    const keys = Object.keys(inputRefs.current);
    const next = keys[keys.indexOf(currentKey) + 1];
    if (next) inputRefs.current[next]?.focus();
  }

  return (
    <div className="space-y-5 pb-20">
      <header className="flex items-start justify-between gap-4 pt-2">
        <div>
          <p className="text-sm text-muted-foreground">Новая тренировка</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Записать быстро</h1>
        </div>
        <Button variant="secondary" size="icon" onClick={() => addExercise()}>
          <Plus className="size-5" />
        </Button>
      </header>

      <Card className="space-y-4">
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <Input type="date" value={draft.date} onChange={(event) => setDate(event.target.value)} />
          <Button variant="secondary" size="icon" aria-label="Раскрыть дату">
            <ChevronDown className="size-4" />
          </Button>
        </div>
        <Input
          placeholder="Теги через запятую: спринт, техника"
          value={tagInput}
          onChange={(event) => {
            setTagInput(event.target.value);
            setTags(event.target.value);
          }}
        />
        <Textarea placeholder="Заметка, самочувствие, покрытие, ветер..." value={draft.notes} onChange={(event) => setNotes(event.target.value)} />
      </Card>

      <div className="space-y-4">
        {draft.exercises.map((exercise, exerciseIndex) => {
          const filteredSuggestions = suggestions.filter((item) => item.name.toLowerCase().includes(exercise.name.toLowerCase())).slice(0, 4);

          return (
            <Card key={exercise.id} className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <Badge>Упражнение {exerciseIndex + 1}</Badge>
                {draft.exercises.length > 1 && (
                  <Button variant="ghost" size="icon" onClick={() => removeExercise(exercise.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>

              <Input
                autoFocus={exerciseIndex === 0}
                placeholder="Например, 60м с барьерами"
                value={exercise.name}
                onChange={(event) => updateExerciseName(exercise.id, event.target.value)}
              />

              {exercise.name.length > 0 && filteredSuggestions.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1 ios-scroll">
                  {filteredSuggestions.map((item) => (
                    <button
                      key={item.id}
                      className="min-h-10 shrink-0 rounded-full border border-border bg-muted px-3 text-sm text-muted-foreground"
                      onClick={() => {
                        updateExerciseName(exercise.id, item.name);
                        setSetCount(exercise.id, item.defaultSetCount);
                        item.defaultMetricTypes.forEach((metricType) => {
                          if (!exercise.metricTypes.includes(metricType)) toggleMetric(exercise.id, metricType);
                        });
                      }}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              )}

              <div>
                <p className="mb-2 text-sm text-muted-foreground">Подходы</p>
                <div className="grid grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((count) => (
                    <button
                      key={count}
                      className={cn(
                        "h-11 rounded-2xl border border-border bg-muted text-sm font-medium transition",
                        exercise.sets.length === count && "border-primary bg-primary/15 text-primary"
                      )}
                      onClick={() => setSetCount(exercise.id, count)}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm text-muted-foreground">Метрики</p>
                <div className="flex gap-2 overflow-x-auto pb-1 ios-scroll">
                  {metricShortcuts.map((metricType) => {
                    const definition = metricDefinitions.find((item) => item.type === metricType)!;
                    const active = exercise.metricTypes.includes(metricType);
                    return (
                      <button
                        key={metricType}
                        className={cn(
                          "min-h-10 shrink-0 rounded-full border border-border bg-muted px-3 text-sm transition",
                          active && "border-primary bg-primary/15 text-primary"
                        )}
                        onClick={() => toggleMetric(exercise.id, metricType)}
                      >
                        {definition.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                {exercise.sets.map((setItem) => (
                  <div key={setItem.id} className="rounded-2xl border border-border bg-background/35 p-3">
                    <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">Подход {setItem.setNumber}</p>
                    <div className="grid gap-2">
                      {setItem.metrics.map((metric) => {
                        const definition = metricDefinitions.find((item) => item.type === metric.metricType)!;
                        const key = `${exercise.id}-${setItem.id}-${metric.metricType}`;
                        return (
                          <label key={metric.metricType} className="grid grid-cols-[6.5rem_1fr] items-center gap-2">
                            <span className="text-sm text-muted-foreground">{definition.label}</span>
                            <Input
                              ref={(node) => {
                                inputRefs.current[key] = node;
                              }}
                              inputMode={definition.inputMode}
                              enterKeyHint="next"
                              placeholder={definition.placeholder}
                              value={metric.value}
                              onChange={(event) => updateMetricValue(exercise.id, setItem.id, metric.metricType, event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") focusNext(key);
                              }}
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <Button variant="secondary" className="w-full" onClick={() => addExercise()}>
        <Plus className="size-4" />
        Добавить упражнение
      </Button>

      {lastSavedCloud === false && <p className="text-center text-sm text-muted-foreground">Сохранено локально. Подключите Supabase для облака.</p>}
      {cloudError && <p className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-primary">{cloudError}</p>}

      <div className="fixed inset-x-0 bottom-[4.8rem] z-40 mx-auto max-w-[640px] px-4">
        <Button className="h-14 w-full shadow-soft" onClick={save} disabled={isSaving}>
          <Check className="size-5" />
          {isSaving ? "Сохраняю..." : "Сохранить тренировку"}
        </Button>
      </div>
    </div>
  );
}
