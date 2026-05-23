"use client";

import { useEffect } from "react";
import { useWorkoutStore } from "@/stores/workout-store";

export function CloudBootstrap() {
  const loadCloudData = useWorkoutStore((state) => state.loadCloudData);

  useEffect(() => {
    void loadCloudData();
  }, [loadCloudData]);

  return null;
}
