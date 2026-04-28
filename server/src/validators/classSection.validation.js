import { z } from "zod";

const classSectionBody = z.object({
  className: z.string().trim().min(1).max(80),
  sections: z.string().trim().min(1).max(120),
  classTeacher: z.string().trim().min(1).max(120),
  totalStudents: z.number().int().min(0),
  capacity: z.number().int().min(1),
  status: z.enum(["Active", "Inactive"]),
});

export const createClassSectionSchema = z.object({
  body: classSectionBody,
});

export const updateClassSectionSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1),
  }),
  body: classSectionBody,
});

export const deleteClassSectionSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1),
  }),
});
