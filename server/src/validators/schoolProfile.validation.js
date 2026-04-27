import { z } from "zod";

export const updateSchoolProfileSchema = z.object({
  body: z.object({
    schoolName: z.string().trim().min(2).max(160),
    shortName: z.string().trim().min(1).max(40),
    establishedYear: z.number().int().min(1800).max(3000),
    boardAffiliation: z.string().trim().max(180).default(""),
    schoolType: z.string().trim().max(120).default(""),

    email: z.string().trim().email(),
    phone: z.string().trim().max(40).default(""),
    website: z.string().trim().max(180).default(""),
    address: z.string().trim().max(500).default(""),

    chairman: z.string().trim().max(120).default(""),
    principal: z.string().trim().max(120).default(""),
    vicePrincipal: z.string().trim().max(120).default(""),
    adminHead: z.string().trim().max(120).default(""),

    currentAcademicYear: z.string().trim().max(20).default(""),
    sessionStart: z.string().trim().min(1),
    sessionEnd: z.string().trim().min(1),
    workingDaysWeekly: z.number().int().min(1).max(7),
  }),
});
