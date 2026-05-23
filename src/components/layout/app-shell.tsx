import { BottomNav } from "./bottom-nav";
import { CloudBootstrap } from "./cloud-bootstrap";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[radial-gradient(circle_at_top,_rgba(93,131,148,0.18),_transparent_32rem),linear-gradient(180deg,#08090b_0%,#101215_100%)]">
      <CloudBootstrap />
      <main className="mx-auto min-h-dvh max-w-[640px] px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
