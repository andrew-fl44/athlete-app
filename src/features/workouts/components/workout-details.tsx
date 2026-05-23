"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWorkoutStore } from "@/stores/workout-store";
import { formatRuDate } from "@/lib/utils";
import { fetchTrainingSessionDetails } from "@/lib/supabase/api";
import { metricDefinitions, TrainingSessionDetails } from "@/types/workout";

export function WorkoutDetails({ id }: { id: string }) {
  const fallbackSession = useWorkoutStore((state) => state.sessions.find((item) => item.id === id));
  const [session, setSession] = useState<TrainingSessionDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const details = await fetchTrainingSessionDetails(id);
        if (isMounted) setSession(details);
      } catch (loadError) {
        if (isMounted) setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить тренировку");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void load();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const visibleSession =
    session ??
    (fallbackSession
      ? {
          ...fallbackSession,
          exercises: []
        }
      : null);

  if (!visibleSession && !isLoading) {
    return (
      <div className="space-y-5 pt-2">
        <Button asChild variant="ghost">
          <Link href="/history">
            <ArrowLeft className="size-4" />
            Назад
          </Link>
        </Button>
        <Card>
          <p className="font-medium">Тренировка не найдена</p>
          <p className="mt-2 text-sm text-muted-foreground">Запись не найдена в Supabase.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" className="px-0">
        <Link href="/history">
          <ArrowLeft className="size-4" />
          История
        </Link>
      </Button>
      <header>
        <p className="text-sm text-muted-foreground">Тренировка</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{visibleSession ? formatRuDate(visibleSession.date) : "Загрузка"}</h1>
      </header>
      {isLoading && <p className="text-sm text-muted-foreground">Загружаю упражнения...</p>}
      {error && <p className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-primary">{error}</p>}
      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium">{visibleSession?.notes || "Без заметки"}</p>
            <p className="mt-2 text-sm text-muted-foreground">Упражнений: {visibleSession?.exerciseCount ?? 0}</p>
          </div>
          <Badge>{visibleSession?.bestLabel || "лог"}</Badge>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {visibleSession?.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      </Card>
      {visibleSession?.exercises.map((exercise) => (
        <Card key={exercise.id} className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{exercise.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{exercise.sets.length} подходов</p>
            </div>
            <Badge>{exercise.metricTypes.length} метрики</Badge>
          </div>
          <div className="space-y-3">
            {exercise.sets.map((setItem) => (
              <div key={setItem.id} className="rounded-2xl border border-border bg-background/35 p-3">
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">Подход {setItem.setNumber}</p>
                <div className="grid gap-2">
                  {setItem.metrics.map((metric) => {
                    const definition = metricDefinitions.find((item) => item.type === metric.metricType);
                    return (
                      <div key={metric.id} className="flex min-h-10 items-center justify-between gap-3 rounded-xl bg-muted px-3">
                        <span className="text-sm text-muted-foreground">{definition?.label ?? metric.metricType}</span>
                        <span className="text-sm font-medium">
                          {metric.valueText ?? metric.valueNumber}
                          {metric.unit ? ` ${metric.unit}` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
      <Button asChild className="w-full">
        <Link href="/workout/new">
          <Plus className="size-4" />
          Новая тренировка
        </Link>
      </Button>
    </div>
  );
}
