"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function submit() {
    setMessage("");
    setIsLoading(true);
    const supabase = createClient();

    if (!supabase) {
      setIsLoading(false);
      setMessage("Supabase не подключен. Открыт демо-режим.");
      router.push("/");
      return;
    }

    const result = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    setIsLoading(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    router.push("/");
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(93,131,148,0.22),_transparent_28rem),#08090b] px-4 py-10">
      <Card className="w-full max-w-sm p-5">
        <div className="mb-8">
          <p className="mb-2 text-sm text-muted-foreground">Track Journal</p>
          <h1 className="text-3xl font-semibold tracking-tight">{isSignUp ? "Создать аккаунт" : "Войти"}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Быстрый журнал тренировок для спринта, барьеров, прыжков и силовой работы.
          </p>
        </div>

        {!isSupabaseConfigured() && (
          <div className="mb-4 rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-primary">
            Supabase env пока не задан. Можно войти в демо-режим без облачного сохранения.
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" className="pl-11" inputMode="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Пароль</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                className="pl-11"
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
          </div>
          {message && <p className="text-sm text-muted-foreground">{message}</p>}
          <Button className="w-full" onClick={submit} disabled={isLoading}>
            {isLoading ? "Секунду..." : isSignUp ? "Зарегистрироваться" : "Продолжить"}
            <ArrowRight className="size-4" />
          </Button>
          <Button className="w-full" variant="ghost" onClick={() => setIsSignUp((value) => !value)}>
            {isSignUp ? "У меня уже есть аккаунт" : "Создать новый аккаунт"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
