import { z } from "zod";
import { TIMETABLE_DAYS } from "../models/Timetable.model.js";

const objectIdString = z.string().trim().regex(/^[a-f\d]{24}$/i, "Invalid id");

const timetableBody = z.object({
  classSectionId: objectIdString,
  // optional legacy field
  classLabel: z.string().trim().min(1).max(100).optional(),
  periods: z.array(z.string().trim().min(1).max(30)).min(1).max(20),
  schedule: z.array(
    z.object({
      day: z.enum(TIMETABLE_DAYS),
      subjects: z.array(z.string().trim().max(120)).max(20),
    })
  ),
});

export const listTimetablesSchema = z.object({
  query: z
    .object({
      classSectionId: objectIdString.optional(),
      classLabel: z.string().trim().min(1).max(100).optional(),
    })
    .optional()
    .default({}),
});

export const createOrUpdateTimetableSchema = z.object({
  body: timetableBody,
});

export const deleteTimetableSchema = z.object({
  params: z.object({
    id: objectIdString,
  }),
});
