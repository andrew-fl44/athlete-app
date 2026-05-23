"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, LogOut, Moon, Shield, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { fetchUserProfile } from "@/lib/supabase/api";
import { UserProfile } from "@/types/workout";

export function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState("Темная");

  useEffect(() => {
    void fetchUserProfile().then(setProfile);
    setTheme(localStorage.getItem("track-journal-theme") ?? "Темная");
  }, []);

  const displayName = profile?.username || profile?.email?.split("@")[0] || "Атлет";
  const initials = useMemo(
    () =>
      displayName
        .split(/[\s._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "А",
    [displayName]
  );

  function toggleTheme() {
    const nextTheme = theme === "Темная" ? "Системная" : "Темная";
    setTheme(nextTheme);
    localStorage.setItem("track-journal-theme", nextTheme);
  }

  async function logout() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/auth");
  }

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <p className="text-sm text-muted-foreground">Аккаунт</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Профиль</h1>
      </header>

      <Card className="flex items-center gap-4">
        <div className="grid size-14 place-items-center rounded-2xl bg-primary/15 text-lg font-semibold text-primary">{initials}</div>
        <div>
          <p className="font-medium">{displayName}</p>
          <p className="text-sm text-muted-foreground">{profile?.email ?? "Supabase профиль"}</p>
        </div>
      </Card>

      <Card className="space-y-3">
        <button className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl bg-muted px-3 text-left" onClick={toggleTheme}>
          <div className="flex items-center gap-3">
            <Moon className="size-5 text-muted-foreground" />
            <span className="text-sm">Тема</span>
          </div>
          <Badge>{theme}</Badge>
        </button>
        {[
          { icon: Smartphone, title: "PWA", value: "Готово к установке" },
          { icon: Shield, title: "Данные", value: profile ? "Supabase подключен" : "Проверка профиля" }
        ].map((item) => (
          <div key={item.title} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-muted px-3">
            <div className="flex items-center gap-3">
              <item.icon className="size-5 text-muted-foreground" />
              <span className="text-sm">{item.title}</span>
            </div>
            <Badge className="gap-1">
              {profile && item.title === "Данные" && <Check className="size-3" />}
              {item.value}
            </Badge>
          </div>
        ))}
      </Card>

      <Button variant="outline" className="w-full" onClick={logout}>
        <LogOut className="size-4" />
        Выйти
      </Button>
    </div>
  );
}
