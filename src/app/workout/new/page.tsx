import { AppShell } from "@/components/layout/app-shell";
import { WorkoutForm } from "@/features/workouts/components/workout-form";

export default function NewWorkoutPage() {
  return (
    <AppShell>
      <WorkoutForm />
    </AppShell>
  );
}
