import mongoose from "mongoose";
import { Student } from "../models/Student.model.js";
import { ApiError } from "../utils/ApiError.js";

const normalizeText = (value) => String(value || "").trim();

const parseOptionalDate = (value) => {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  const d = new Date(raw);
  // Invalid date -> null (validation should catch most cases)
  // eslint-disable-next-line no-restricted-globals
  return isNaN(d.getTime()) ? null : d;
};

const toResponse = (doc) => {
  const classSection = doc.classSectionId && typeof doc.classSectionId === "object" ? doc.classSectionId : null;
  const className = classSection?.className || "";
  return {
  id: String(doc._id),
  studentCode: doc.studentCode,
  admissionNo: doc.admissionNo,
  firstName: doc.firstName,
  lastName: doc.lastName,
  fullName: `${doc.firstName} ${doc.lastName}`.trim(),
  dob: doc.dob ? doc.dob.toISOString().slice(0, 10) : "",
  gender: doc.gender,
  bloodGroup: doc.bloodGroup,
  religion: doc.religion,
  category: doc.category,
  aadhar: doc.aadhar,
  phone: doc.phone,
  email: doc.email,
  address: doc.address,
  classSectionId: doc.classSectionId ? String(doc.classSectionId._id || doc.classSectionId) : null,
  classSection: classSection
    ? {
        id: String(classSection._id),
        className: classSection.className || "",
      }
    : null,
  className,
  section: doc.section,
  rollNo: doc.rollNo ?? null,
  admissionDate: doc.admissionDate ? doc.admissionDate.toISOString().slice(0, 10) : "",
  previousSchool: doc.previousSchool,
  guardian: {
    fatherName: doc.guardian?.fatherName || "",
    fatherPhone: doc.guardian?.fatherPhone || "",
    fatherEmail: doc.guardian?.fatherEmail || "",
    fatherOccupation: doc.guardian?.fatherOccupation || "",
    motherName: doc.guardian?.motherName || "",
    motherPhone: doc.guardian?.motherPhone || "",
  },
  status: doc.status,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
  };
};

const generateStudentCode = async () => {
  const count = await Student.countDocuments();
  const next = count + 1;
  return `STU${String(next).padStart(5, "0")}`;
};

const generateAdmissionNo = async () => {
  const year = new Date().getFullYear();
  const count = await Student.countDocuments({ admissionNo: new RegExp(`^ADM${year}-`) });
  return `ADM${year}-${String(count + 1).padStart(4, "0")}`;
};

const normalizePayload = async ({ payload, isCreate }) => {
  const firstName = normalizeText(payload.firstName);
  const lastName = normalizeText(payload.lastName);

  const classSectionIdRaw = payload.classSectionId ?? payload.classSection;
  const classSectionId =
    classSectionIdRaw && typeof classSectionIdRaw === "string" && mongoose.Types.ObjectId.isValid(classSectionIdRaw)
      ? new mongoose.Types.ObjectId(classSectionIdRaw)
      : classSectionIdRaw && typeof classSectionIdRaw === "object"
        ? classSectionIdRaw
        : null;
  const section = normalizeText(payload.section);

  const studentCode = isCreate
    ? normalizeText(payload.studentCode) || (await generateStudentCode())
    : normalizeText(payload.studentCode);
  const admissionNo = isCreate
    ? normalizeText(payload.admissionNo) || (await generateAdmissionNo())
    : normalizeText(payload.admissionNo);

  return {
    ...(studentCode ? { studentCode } : {}),
    ...(admissionNo ? { admissionNo } : {}),
    firstName,
    lastName,
    dob: parseOptionalDate(payload.dob),
    gender: normalizeText(payload.gender),
    bloodGroup: normalizeText(payload.bloodGroup),
    religion: normalizeText(payload.religion),
    category: normalizeText(payload.category),
    aadhar: normalizeText(payload.aadhar),
    phone: normalizeText(payload.phone),
    email: normalizeText(payload.email).toLowerCase(),
    address: normalizeText(payload.address),
    classSectionId,
    section,
    rollNo:
      payload.rollNo === "" || payload.rollNo === null || payload.rollNo === undefined
        ? null
        : Number(payload.rollNo),
    admissionDate: parseOptionalDate(payload.admissionDate),
    previousSchool: normalizeText(payload.previousSchool),
    guardian: {
      fatherName: normalizeText(payload.guardian?.fatherName ?? payload.fatherName),
      fatherPhone: normalizeText(payload.guardian?.fatherPhone ?? payload.fatherPhone),
      fatherEmail: normalizeText(payload.guardian?.fatherEmail ?? payload.fatherEmail).toLowerCase(),
      fatherOccupation: normalizeText(payload.guardian?.fatherOccupation ?? payload.fatherOccupation),
      motherName: normalizeText(payload.guardian?.motherName ?? payload.motherName),
      motherPhone: normalizeText(payload.guardian?.motherPhone ?? payload.motherPhone),
    },
    status: payload.status || "Active",
  };
};

export const listStudents = async ({ q, classSectionId, section, status } = {}) => {
  const query = {};
  const search = normalizeText(q);
  if (search) {
    query.$or = [
      { firstName: new RegExp(search, "i") },
      { lastName: new RegExp(search, "i") },
      { studentCode: new RegExp(search, "i") },
      { admissionNo: new RegExp(search, "i") },
      { phone: new RegExp(search, "i") },
    ];
  }

  const classSectionIdNorm = normalizeText(classSectionId);
  if (classSectionIdNorm) query.classSectionId = classSectionIdNorm;

  const sectionNorm = normalizeText(section);
  if (sectionNorm) query.section = sectionNorm;
  if (status) query.status = status;

  const docs = await Student.find(query)
    .populate("classSectionId", "className sections")
    .sort({ createdAt: -1 })
    .limit(1000);
  return docs.map(toResponse);
};

export const getStudentById = async (id) => {
  const doc = await Student.findById(id).populate("classSectionId", "className sections");
  if (!doc) throw new ApiError(404, "Student not found");
  return toResponse(doc);
};

export const createStudent = async (payload) => {
  const normalized = await normalizePayload({ payload, isCreate: true });
  const created = await Student.create(normalized);
  const doc = await Student.findById(created._id).populate("classSectionId", "className sections");
  return toResponse(doc);
};

export const updateStudent = async ({ id, payload }) => {
  const existing = await Student.findById(id);
  if (!existing) throw new ApiError(404, "Student not found");

  const normalized = await normalizePayload({ payload, isCreate: false });
  await Student.findByIdAndUpdate(id, { $set: normalized }, { new: true });
  const doc = await Student.findById(id).populate("classSectionId", "className sections");
  return toResponse(doc);
};

export const deleteStudent = async (id) => {
  const deleted = await Student.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Student not found");
};

