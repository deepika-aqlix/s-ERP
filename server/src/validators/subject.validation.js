import { z } from "zod";

const subjectBody = z.object({
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().min(1).max(24),
  type: z.enum(["Core", "Elective"]),
  classes: z.string().trim().min(1).max(80),
  teachers: z.number().int().min(0),
  status: z.enum(["Active", "Inactive"]),
});

export const createSubjectSchema = z.object({
  body: subjectBody,
});

export const updateSubjectSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1),
  }),
  body: subjectBody,
});

export const deleteSubjectSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1),
  }),
});
