import { ClassSection } from "../models/ClassSection.model.js";
import { ApiError } from "../utils/ApiError.js";

const toResponse = (doc) => ({
  id: String(doc._id),
  class: doc.className,
  sections: doc.sections,
  classTeacher: doc.classTeacher,
  totalStudents: doc.totalStudents,
  capacity: doc.capacity,
  status: doc.status,
});

const normalizeClassName = (value) => value.trim();

/** Uppercase each token, strip all whitespace, sort for duplicate checks; stored without spaces. */
const normalizeSections = (value) =>
  value
    .split(",")
    .map((part) => part.replace(/\s/g, "").toUpperCase())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
    .join(",");

export const listClassSections = async () => {
  const records = await ClassSection.find().sort({ className: 1 });
  return records.map(toResponse);
};

export const createClassSection = async (payload) => {
  const className = normalizeClassName(payload.className);
  const sections = normalizeSections(payload.sections);
  const sameClass = await ClassSection.find({ className }).select("sections");
  const duplicate = sameClass.some((doc) => normalizeSections(doc.sections) === sections);
  if (duplicate) throw new ApiError(409, "This class and section combination already exists");

  const created = await ClassSection.create({
    className,
    sections,
    classTeacher: payload.classTeacher.trim(),
    totalStudents: payload.totalStudents,
    capacity: payload.capacity,
    status: payload.status,
  });

  return toResponse(created);
};

export const updateClassSection = async ({ id, payload }) => {
  const className = normalizeClassName(payload.className);
  const sections = normalizeSections(payload.sections);
  const sameClass = await ClassSection.find({
    _id: { $ne: id },
    className,
  }).select("sections");
  const duplicate = sameClass.some((doc) => normalizeSections(doc.sections) === sections);
  if (duplicate) throw new ApiError(409, "This class and section combination already exists");

  const updated = await ClassSection.findByIdAndUpdate(
    id,
    {
      $set: {
        className,
        sections,
        classTeacher: payload.classTeacher.trim(),
        totalStudents: payload.totalStudents,
        capacity: payload.capacity,
        status: payload.status,
      },
    },
    { new: true }
  );

  if (!updated) throw new ApiError(404, "Class record not found");
  return toResponse(updated);
};

export const deleteClassSection = async (id) => {
  const deleted = await ClassSection.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Class record not found");
};
