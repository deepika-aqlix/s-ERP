import { Subject } from "../models/Subject.model.js";
import { ApiError } from "../utils/ApiError.js";

const toResponse = (doc) => ({
  id: String(doc._id),
  name: doc.name,
  code: doc.code,
  type: doc.type,
  classes: doc.classes,
  teachers: doc.teachers,
  status: doc.status,
});

const normalizeCode = (value) => value.trim().toUpperCase();

export const listSubjects = async () => {
  const records = await Subject.find().sort({ name: 1 });
  return records.map(toResponse);
};

export const createSubject = async (payload) => {
  const code = normalizeCode(payload.code);
  const duplicate = await Subject.findOne({ code }).select("_id");
  if (duplicate) throw new ApiError(409, "A subject with this code already exists");

  const created = await Subject.create({
    name: payload.name.trim(),
    code,
    type: payload.type,
    classes: payload.classes.trim(),
    teachers: payload.teachers,
    status: payload.status,
  });

  return toResponse(created);
};

export const updateSubject = async ({ id, payload }) => {
  const code = normalizeCode(payload.code);
  const duplicate = await Subject.findOne({
    _id: { $ne: id },
    code,
  }).select("_id");
  if (duplicate) throw new ApiError(409, "A subject with this code already exists");

  const updated = await Subject.findByIdAndUpdate(
    id,
    {
      $set: {
        name: payload.name.trim(),
        code,
        type: payload.type,
        classes: payload.classes.trim(),
        teachers: payload.teachers,
        status: payload.status,
      },
    },
    { new: true }
  );

  if (!updated) throw new ApiError(404, "Subject not found");
  return toResponse(updated);
};

export const deleteSubject = async (id) => {
  const deleted = await Subject.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Subject not found");
};
