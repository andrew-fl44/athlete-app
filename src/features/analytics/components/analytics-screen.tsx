"use client";

import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Award, CalendarCheck, ChevronDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWorkoutStore } from "@/stores/workout-store";
import { fetchExerciseAnalytics } from "@/lib/supabase/api";
import { ExerciseAnalytics, MetricType, metricDefinitions } from "@/types/workout";

export function AnalyticsScreen() {
  const sessions = useWorkoutStore((state) => state.sessions);
  const library = useWorkoutStore((state) => state.library);
  const firstExercise = library[0]?.name ?? "";
  const [selectedExercise, setSelectedExercise] = useState(firstExercise);
  const selectedLibraryItem = useMemo(
    () => library.find((item) => item.name === selectedExercise),
    [library, selectedExercise]
  );
  const availableMetrics = selectedLibraryItem?.defaultMetricTypes.filter((metric) => metric !== "comment") ?? ["time"];
  const [metricType, setMetricType] = useState<MetricType>((availableMetrics[0] ?? "time") as MetricType);
  const [analytics, setAnalytics] = useState<ExerciseAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedExercise && firstExercise) {
      setSelectedExercise(firstExercise);
    }
  }, [firstExercise, selectedExercise]);

  useEffect(() => {
    const nextMetric = selectedLibraryItem?.defaultMetricTypes.find((metric) => metric !== "comment") ?? "time";
    setMetricType(nextMetric);
  }, [selectedLibraryItem]);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!selectedExercise) {
        setAnalytics(null);
        return;
      }
      setError(null);
      try {
        const result = await fetchExerciseAnalytics(selectedExercise, metricType);
        if (isMounted) setAnalytics(result);
      } catch (loadError) {
        if (isMounted) setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить аналитику");
      }
    }

    void load();
    return () => {
      isMounted = false;
    };
  }, [metricType, selectedExercise]);

  const chartData = (analytics?.points ?? []).map((point) => ({
    date: new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(new Date(point.date)),
    value: point.value
  }));
  const metricLabel = metricDefinitions.find((item) => item.type === metricType)?.label ?? "Метрика";

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <p className="text-sm text-muted-foreground">Прогресс</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Аналитика</h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <Award className="mb-4 size-5 text-primary" />
          <p className="text-2xl font-semibold">{analytics?.bestLabel ?? "—"}</p>
          <p className="text-sm text-muted-foreground">Лучший результат</p>
        </Card>
        <Card>
          <CalendarCheck className="mb-4 size-5 text-success" />
          <p className="text-2xl font-semibold">{sessions.length}</p>
          <p className="text-sm text-muted-foreground">Тренировок</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <label className="block">
          <span className="mb-2 block text-sm text-muted-foreground">Упражнение</span>
          <div className="relative">
            <select
              className="h-12 w-full appearance-none rounded-2xl border border-input bg-card px-4 pr-10 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={selectedExercise}
              onChange={(event) => setSelectedExercise(event.target.value)}
            >
              {library.length === 0 && <option value="">Пока нет упражнений</option>}
              {library.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1 ios-scroll">
          {availableMetrics.map((metric) => {
            const definition = metricDefinitions.find((item) => item.type === metric);
            return (
              <button
                key={metric}
                className={`min-h-10 shrink-0 rounded-full border px-3 text-sm ${
                  metricType === metric ? "border-primary bg-primary/15 text-primary" : "border-border bg-muted text-muted-foreground"
                }`}
                onClick={() => setMetricType(metric)}
              >
                {definition?.label ?? metric}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="p-0">
        <div className="flex items-center justify-between p-4">
          <div>
            <p className="font-medium">{selectedExercise || "Выберите упражнение"}</p>
            <p className="text-sm text-muted-foreground">{metricLabel}: динамика</p>
          </div>
          <Badge>{chartData.length} точек</Badge>
        </div>
        <div className="h-56 px-1 pb-4">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: 0, right: 12, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="time" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#77a9bf" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#77a9bf" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 12 }} />
                <YAxis domain={["dataMin - 0.05", "dataMax + 0.05"]} hide />
                <Tooltip
                  contentStyle={{ background: "#111318", border: "1px solid #2b2f36", borderRadius: 16, color: "#f0eee8" }}
                  labelStyle={{ color: "#f0eee8" }}
                />
                <Area type="monotone" dataKey="value" stroke="#77a9bf" strokeWidth={3} fill="url(#time)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid h-full place-items-center px-6 text-center text-sm text-muted-foreground">
              {error || "Для графика нужны числовые результаты по выбранной метрике."}
            </div>
          )}
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="size-5 text-success" />
          <p className="font-medium">Персональные ориентиры</p>
        </div>
        <div className="space-y-3">
          {analytics?.bestLabel ? (
            <div className="flex items-center justify-between rounded-2xl bg-muted p-3">
              <span className="text-sm">
                {selectedExercise} - {analytics.bestLabel}
              </span>
              <Badge>PB</Badge>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Рекорды появятся после нескольких записей с числовыми метриками.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
