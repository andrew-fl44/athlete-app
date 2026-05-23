"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { BarChart3, Clock3, Home, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items: { href: Route; label: string; icon: typeof Home }[] = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/history", label: "История", icon: Clock3 },
  { href: "/workout/new", label: "Добавить", icon: Plus },
  { href: "/analytics", label: "Аналитика", icon: BarChart3 },
  { href: "/profile", label: "Профиль", icon: User }
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-background/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl">
      <div className="mx-auto grid max-w-[640px] grid-cols-5 gap-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium text-muted-foreground transition active:scale-[0.97]",
                isActive && "bg-muted text-foreground"
              )}
            >
              <Icon className="size-5" strokeWidth={isActive ? 2.4 : 2} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
