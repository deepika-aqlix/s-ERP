import { z } from "zod";
import { MASTER_TYPES } from "../models/MasterItem.model.js";

export const listMastersSchema = z.object({
  query: z
    .object({
      type: z.enum(MASTER_TYPES).optional(),
    })
    .optional()
    .default({}),
});

export const typeParamSchema = z.object({
  params: z.object({
    type: z.enum(MASTER_TYPES),
  }),
});

export const createMasterSchema = z.object({
  params: z.object({
    type: z.enum(MASTER_TYPES),
  }),
  body: z.object({
    name: z.string().trim().min(1).max(120),
  }),
});

export const updateMasterSchema = z.object({
  params: z.object({
    type: z.enum(MASTER_TYPES),
    id: z.string().trim().min(1),
  }),
  body: z.object({
    name: z.string().trim().min(1).max(120).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const deleteMasterSchema = z.object({
  params: z.object({
    type: z.enum(MASTER_TYPES),
    id: z.string().trim().min(1),
  }),
});
