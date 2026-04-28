import mongoose from "mongoose";
import { Timetable, TIMETABLE_DAYS } from "../models/Timetable.model.js";
import { ClassSection } from "../models/ClassSection.model.js";
import { ApiError } from "../utils/ApiError.js";

const normalizeText = (value) => String(value || "").trim();

const normalizePayload = (payload) => {
  const periods = (payload.periods || []).map((v) => normalizeText(v));
  const byDay = new Map(
    (payload.schedule || []).map((d) => [
      d.day,
      (d.subjects || []).map((s) => normalizeText(s)).slice(0, periods.length),
    ])
  );

  const schedule = TIMETABLE_DAYS.map((day) => ({
    day,
    subjects: (byDay.get(day) || [])
      .concat(Array(periods.length).fill(""))
      .slice(0, periods.length),
  }));

  return {
    classSectionId: new mongoose.Types.ObjectId(String(payload.classSectionId)),
    periods,
    schedule,
  };
};

const toResponse = (doc) => {
  const classSection =
    doc.classSectionId && typeof doc.classSectionId === "object" ? doc.classSectionId : null;
  return {
    id: String(doc._id),
    classSectionId: doc.classSectionId ? String(doc.classSectionId._id || doc.classSectionId) : null,
    classLabel: classSection?.className || "",
    periods: doc.periods,
    schedule: doc.schedule.map((d) => ({ day: d.day, subjects: d.subjects })),
  };
};

export const listTimetables = async ({ classSectionId, classLabel } = {}) => {
  const query = {};
  const idNorm = normalizeText(classSectionId);
  if (idNorm) query.classSectionId = idNorm;

  // legacy: lookup by classLabel -> find matching classSection by className
  const labelNorm = normalizeText(classLabel);
  if (labelNorm && !idNorm) {
    const cs = await ClassSection.findOne({ className: labelNorm }).select("_id");
    if (cs) query.classSectionId = cs._id;
  }

  const docs = await Timetable.find(query)
    .populate("classSectionId", "className")
    .sort({ createdAt: -1 });
  return docs.map(toResponse);
};

export const upsertTimetable = async (payload) => {
  const normalized = normalizePayload(payload);
  const doc = await Timetable.findOneAndUpdate(
    { classSectionId: normalized.classSectionId },
    { $set: normalized },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  await ClassSection.findByIdAndUpdate(normalized.classSectionId, { $set: { timetableId: doc._id } });
  const populated = await Timetable.findById(doc._id).populate("classSectionId", "className");
  return toResponse(populated);
};

export const deleteTimetable = async (id) => {
  const doc = await Timetable.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, "Timetable not found");
  await ClassSection.findByIdAndUpdate(doc.classSectionId, { $set: { timetableId: null } });
};
