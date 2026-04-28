import { z } from "zod";

const objectIdString = z.string().trim().regex(/^[a-f\d]{24}$/i, "Invalid id");
const optionalObjectId = z.union([objectIdString, z.literal(""), z.null()]).optional();

const staffBody = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(1).max(20),
  dateOfBirth: z.union([z.string(), z.literal(""), z.null()]).optional(),
  gender: z.enum(["male", "female", "other", ""]).optional(),
  departmentId: objectIdString,
  designationId: objectIdString,
  roleId: optionalObjectId,
  joinDate: z.union([z.string(), z.literal(""), z.null()]).optional(),
  qualification: z.string().trim().max(200).optional(),
  experience: z.string().trim().max(120).optional(),
  address: z.string().trim().max(500).optional(),
  bankName: z.string().trim().max(120).optional(),
  accountNumber: z.string().trim().max(40).optional(),
  ifscCode: z.string().trim().max(20).optional(),
  monthlySalary: z.union([z.number().min(0), z.null()]).optional(),
  panNumber: z.string().trim().max(20).optional(),
  epfNumber: z.string().trim().max(40).optional(),
  documents: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        type: z.string().trim().max(80).optional(),
        size: z.number().min(0).optional(),
      })
    )
    .optional(),
  status: z.enum(["Active", "Inactive"]).optional(),
});

export const createStaffSchema = z.object({
  body: staffBody,
});

export const updateStaffSchema = z.object({
  params: z.object({
    id: objectIdString,
  }),
  body: staffBody,
});

export const getStaffSchema = z.object({
  params: z.object({
    id: objectIdString,
  }),
});

export const deleteStaffSchema = z.object({
  params: z.object({
    id: objectIdString,
  }),
});
