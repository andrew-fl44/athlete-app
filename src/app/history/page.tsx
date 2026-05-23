import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { HistoryScreen } from "@/features/history/components/history-screen";

export default function HistoryPage() {
  return (
    <AppShell>
      <Suspense fallback={null}>
        <HistoryScreen />
      </Suspense>
    </AppShell>
  );
}
