"use client";

import Link from "next/link";
import type { Route } from "next";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkoutStore } from "@/stores/workout-store";
import { formatRuDate } from "@/lib/utils";
import { useMemo, useState } from "react";

export function HistoryScreen() {
  const sessions = useWorkoutStore((state) => state.sessions);
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const selectedDate = searchParams.get("date") ?? "";

  const tags = Array.from(new Set(sessions.flatMap((session) => session.tags)));
  const filtered = useMemo(
    () =>
      sessions.filter((session) => {
        const matchesQuery = `${session.notes ?? ""} ${session.bestLabel ?? ""}`.toLowerCase().includes(query.toLowerCase());
        const matchesTag = !tag || session.tags.includes(tag);
        const matchesDate = !selectedDate || session.date === selectedDate;
        return matchesQuery && matchesTag && matchesDate;
      }),
    [query, selectedDate, sessions, tag]
  );

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <p className="text-sm text-muted-foreground">Архив</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">История</h1>
      </header>

      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-11" placeholder="Поиск по заметкам" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <Button variant="secondary" size="icon">
          <SlidersHorizontal className="size-4" />
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 ios-scroll">
        {selectedDate && (
          <Badge className="min-h-10 shrink-0 border-primary bg-primary/15 text-primary">
            {new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(new Date(selectedDate))}
          </Badge>
        )}
        <button
          className={`min-h-10 shrink-0 rounded-full border px-3 text-sm ${!tag ? "border-primary bg-primary/15 text-primary" : "border-border bg-muted text-muted-foreground"}`}
          onClick={() => setTag("")}
        >
          Все
        </button>
        {tags.map((item) => (
          <button
            key={item}
            className={`min-h-10 shrink-0 rounded-full border px-3 text-sm ${tag === item ? "border-primary bg-primary/15 text-primary" : "border-border bg-muted text-muted-foreground"}`}
            onClick={() => setTag(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="space-y-3">
        {filtered.map((session) => (
          <Link key={session.id} href={`/workout/${session.id}` as Route}>
            <Card className="mb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{formatRuDate(session.date)}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{session.notes || "Без заметки"}</p>
                </div>
                <Badge>{session.exerciseCount} упр.</Badge>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {session.tags.map((item) => (
                  <Badge key={item}>{item}</Badge>
                ))}
              </div>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
