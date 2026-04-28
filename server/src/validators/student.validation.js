import { z } from "zod";

const objectIdString = z.string().trim().regex(/^[a-f\d]{24}$/i, "Invalid id");

const optionalDate = z.union([z.string().trim(), z.literal(""), z.null()]).optional();

const studentBody = z.object({
  studentCode: z.string().trim().max(32).optional(),
  admissionNo: z.string().trim().max(40).optional(),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  dob: optionalDate,
  gender: z.enum(["male", "female", "other", ""]).optional(),
  bloodGroup: z.string().trim().max(8).optional(),
  religion: z.string().trim().max(80).optional(),
  category: z.string().trim().max(20).optional(),
  aadhar: z.string().trim().max(20).optional(),
  phone: z.string().trim().max(20).optional(),
  email: z.string().trim().max(120).optional(),
  address: z.string().trim().max(500).optional(),

  classSectionId: objectIdString.optional().nullable(),
  section: z.string().trim().max(10).optional(),
  rollNo: z.union([z.number().min(0), z.string().trim(), z.null()]).optional(),
  admissionDate: optionalDate,
  previousSchool: z.string().trim().max(200).optional(),

  guardian: z
    .object({
      fatherName: z.string().trim().max(120).optional(),
      fatherPhone: z.string().trim().max(20).optional(),
      fatherEmail: z.string().trim().max(120).optional(),
      fatherOccupation: z.string().trim().max(120).optional(),
      motherName: z.string().trim().max(120).optional(),
      motherPhone: z.string().trim().max(20).optional(),
    })
    .optional(),

  // Back-compat with current UI shape
  fatherName: z.string().trim().max(120).optional(),
  fatherPhone: z.string().trim().max(20).optional(),
  fatherEmail: z.string().trim().max(120).optional(),
  fatherOccupation: z.string().trim().max(120).optional(),
  motherName: z.string().trim().max(120).optional(),
  motherPhone: z.string().trim().max(20).optional(),

  status: z.enum(["Active", "Inactive"]).optional(),
});

export const listStudentsSchema = z.object({
  query: z
    .object({
      q: z.string().trim().max(120).optional(),
      classSectionId: objectIdString.optional(),
      section: z.string().trim().max(10).optional(),
      status: z.enum(["Active", "Inactive"]).optional(),
    })
    .optional()
    .default({}),
});

export const getStudentSchema = z.object({
  params: z.object({
    id: objectIdString,
  }),
});

export const createStudentSchema = z.object({
  body: studentBody,
});

export const updateStudentSchema = z.object({
  params: z.object({
    id: objectIdString,
  }),
  body: studentBody,
});

export const deleteStudentSchema = z.object({
  params: z.object({
    id: objectIdString,
  }),
});

