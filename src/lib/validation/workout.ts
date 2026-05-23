import { z } from "zod";
import { metricTypes } from "@/types/workout";

export const metricTypeSchema = z.enum(metricTypes);

export const workoutSchema = z.object({
  date: z.string().min(1, "Укажите дату"),
  notes: z.string().optional(),
  tags: z.array(z.string()).default([]),
  exercises: z
    .array(
      z.object({
        name: z.string().min(1, "Название упражнения обязательно"),
        metricTypes: z.array(metricTypeSchema).min(1),
        sets: z.array(
          z.object({
            metrics: z.array(
              z.object({
                metricType: metricTypeSchema,
                value: z.string().optional(),
                unit: z.string().optional()
              })
            )
          })
        )
      })
    )
    .min(1, "Добавьте упражнение")
});
