import { AppShell } from "@/components/layout/app-shell";
import { WorkoutDetails } from "@/features/workouts/components/workout-details";

export default async function WorkoutDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AppShell>
      <WorkoutDetails id={id} />
    </AppShell>
  );
}
