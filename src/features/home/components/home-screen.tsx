"use client";

import Link from "next/link";
import type { Route } from "next";
import { CalendarDays, Plus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWorkoutStore } from "@/stores/workout-store";
import { formatRuDate } from "@/lib/utils";

function weekDays() {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 3 + index);
    return date;
  });
}

function countStreak(dates: string[]) {
  const dateSet = new Set(dates);
  const cursor = new Date();
  let streak = 0;

  while (dateSet.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function HomeScreen() {
  const sessions = useWorkoutStore((state) => state.sessions);
  const isLoadingCloud = useWorkoutStore((state) => state.isLoadingCloud);
  const cloudError = useWorkoutStore((state) => state.cloudError);
  const todayIso = new Date().toISOString().slice(0, 10);
  const streak = countStreak(sessions.map((session) => session.date));

  return (
    <div className="space-y-6">
      <header className="pt-2">
        <p className="text-sm text-muted-foreground">Сегодня</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{formatRuDate(new Date())}</h1>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <Button asChild className="h-16 justify-between px-4">
          <Link href="/workout/new">
            <span>Быстрая запись</span>
            <Plus className="size-5" />
          </Link>
        </Button>
        <Card className="flex h-16 items-center gap-3 p-4">
          <Zap className="size-5 text-success" />
          <div>
            <p className="text-sm font-medium">Серия</p>
            <p className="text-xs text-muted-foreground">{streak} дн.</p>
          </div>
        </Card>
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <CalendarDays className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-medium text-muted-foreground">Неделя</h2>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {weekDays().map((day) => {
            const iso = day.toISOString().slice(0, 10);
            const hasWorkout = sessions.some((session) => session.date === iso);
            const isToday = iso === todayIso;
            return (
              <Link
                key={iso}
                href={`/history?date=${iso}` as Route}
                className={`flex aspect-[0.74] flex-col items-center justify-center rounded-2xl border text-sm ${
                  isToday ? "border-primary bg-primary/15 text-primary" : "border-border bg-card"
                } transition active:scale-[0.97]`}
              >
                <span className="text-[11px] text-muted-foreground">
                  {new Intl.DateTimeFormat("ru-RU", { weekday: "short" }).format(day)}
                </span>
                <span className="mt-1 font-semibold">{day.getDate()}</span>
                <span className={`mt-2 size-1.5 rounded-full ${hasWorkout ? "bg-success" : "bg-muted"}`} />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Последние тренировки</h2>
          <Link href="/history" className="text-sm text-primary">
            Все
          </Link>
        </div>
        {isLoadingCloud && <p className="text-sm text-muted-foreground">Загружаю данные из Supabase...</p>}
        {cloudError && <p className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-primary">{cloudError}</p>}
        {sessions.slice(0, 4).map((session) => (
            <Link key={session.id} href={`/workout/${session.id}` as Route}>
            <Card className="mb-3 transition active:scale-[0.99]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{formatRuDate(session.date)}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{session.notes || "Тренировка без заметки"}</p>
                </div>
                <Badge>{session.exerciseCount} упр.</Badge>
              </div>
              {session.bestLabel && <p className="mt-3 text-sm text-primary">{session.bestLabel}</p>}
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
