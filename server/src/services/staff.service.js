import mongoose from "mongoose";
import { Staff } from "../models/Staff.model.js";
import { MasterItem } from "../models/MasterItem.model.js";
import { ApiError } from "../utils/ApiError.js";

const parseOptionalDate = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const idFromRef = (ref) => {
  if (!ref) return "";
  if (typeof ref === "object" && ref !== null && "_id" in ref) return String(ref._id);
  return String(ref);
};

const toResponse = (doc, deptName, desigName) => ({
  id: String(doc._id),
  employeeCode: doc.employeeCode,
  fullName: doc.fullName,
  email: doc.email,
  phone: doc.phone,
  dateOfBirth: doc.dateOfBirth ? doc.dateOfBirth.toISOString().slice(0, 10) : "",
  gender: doc.gender || "",
  departmentId: idFromRef(doc.departmentId),
  designationId: idFromRef(doc.designationId),
  roleId: idFromRef(doc.roleId),
  department: deptName ?? "",
  designation: desigName ?? "",
  role: doc.roleId?.name ?? "",
  joinDate: doc.joinDate ? doc.joinDate.toISOString().slice(0, 10) : "",
  qualification: doc.qualification ?? "",
  experience: doc.experience ?? "",
  address: doc.address ?? "",
  bankName: doc.bankName ?? "",
  accountNumber: doc.accountNumber ?? "",
  ifscCode: doc.ifscCode ?? "",
  monthlySalary: doc.monthlySalary ?? null,
  panNumber: doc.panNumber ?? "",
  epfNumber: doc.epfNumber ?? "",
  documents: Array.isArray(doc.documents)
    ? doc.documents.map((f) => ({
        name: f.name ?? "",
        type: f.type ?? "",
        size: Number(f.size ?? 0),
      }))
    : [],
  status: doc.status,
});

async function assertDepartmentAndDesignation(departmentId, designationId) {
  const dept = await MasterItem.findOne({
    _id: departmentId,
    type: "Departments",
  }).select("name");
  if (!dept) throw new ApiError(400, "Invalid department");

  const des = await MasterItem.findOne({
    _id: designationId,
    type: "Designations",
  }).select("name");
  if (!des) throw new ApiError(400, "Invalid designation");

  return { deptName: dept.name, desigName: des.name };
}

async function assertOptionalRole(roleId) {
  if (!roleId) return;
  const role = await MasterItem.findOne({
    _id: roleId,
    type: "Roles",
  }).select("name");
  if (!role) throw new ApiError(400, "Invalid role");
}

async function nextEmployeeCode() {
  let n = await Staff.countDocuments();
  let attempt = 0;
  while (attempt < 50) {
    const code = `EMP${String(n + 1).padStart(4, "0")}`;
    const exists = await Staff.findOne({ employeeCode: code }).select("_id");
    if (!exists) return code;
    n += 1;
    attempt += 1;
  }
  return `EMP${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

const payloadToDocFields = (payload, { employeeCode }) => ({
  ...(employeeCode ? { employeeCode } : {}),
  fullName: payload.fullName.trim(),
  email: payload.email.trim().toLowerCase(),
  phone: payload.phone.trim(),
  dateOfBirth: parseOptionalDate(payload.dateOfBirth),
  gender: payload.gender ?? "",
  departmentId: new mongoose.Types.ObjectId(payload.departmentId),
  designationId: new mongoose.Types.ObjectId(payload.designationId),
  roleId: payload.roleId ? new mongoose.Types.ObjectId(payload.roleId) : null,
  joinDate: parseOptionalDate(payload.joinDate),
  qualification: payload.qualification?.trim() ?? "",
  experience: payload.experience?.trim() ?? "",
  address: payload.address?.trim() ?? "",
  bankName: payload.bankName?.trim() ?? "",
  accountNumber: payload.accountNumber?.trim() ?? "",
  ifscCode: payload.ifscCode?.trim() ?? "",
  monthlySalary:
    payload.monthlySalary === undefined || payload.monthlySalary === null
      ? null
      : Number(payload.monthlySalary),
  panNumber: payload.panNumber?.trim() ?? "",
  epfNumber: payload.epfNumber?.trim() ?? "",
  documents: Array.isArray(payload.documents)
    ? payload.documents
        .map((f) => ({
          name: f?.name?.trim?.() ?? "",
          type: f?.type?.trim?.() ?? "",
          size: Number(f?.size ?? 0),
        }))
        .filter((f) => f.name)
    : [],
  status: payload.status ?? "Active",
});

export const listStaff = async () => {
  const rows = await Staff.find()
    .populate("departmentId", "name")
    .populate("designationId", "name")
    .populate("roleId", "name")
    .sort({ fullName: 1 })
    .lean();

  return rows.map((doc) =>
    toResponse(doc, doc.departmentId?.name ?? "", doc.designationId?.name ?? "")
  );
};

export const getStaffById = async (id) => {
  const doc = await Staff.findById(id)
    .populate("departmentId", "name")
    .populate("designationId", "name")
    .populate("roleId", "name")
    .lean();

  if (!doc) throw new ApiError(404, "Staff not found");
  return toResponse(doc, doc.departmentId?.name ?? "", doc.designationId?.name ?? "");
};

export const createStaff = async (payload) => {
  await assertDepartmentAndDesignation(payload.departmentId, payload.designationId);
  await assertOptionalRole(payload.roleId);

  const employeeCode = await nextEmployeeCode();

  try {
    const created = await Staff.create(payloadToDocFields(payload, { employeeCode }));
    const populated = await Staff.findById(created._id)
      .populate("departmentId", "name")
      .populate("designationId", "name")
      .populate("roleId", "name")
      .lean();

    return toResponse(
      populated,
      populated.departmentId?.name ?? "",
      populated.designationId?.name ?? ""
    );
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0];
      if (field === "email") throw new ApiError(409, "A staff member with this email already exists");
      if (field === "employeeCode") throw new ApiError(409, "Employee code conflict; retry");
      throw new ApiError(409, "Duplicate staff record");
    }
    throw err;
  }
};

export const updateStaff = async ({ id, payload }) => {
  await assertDepartmentAndDesignation(payload.departmentId, payload.designationId);
  await assertOptionalRole(payload.roleId);

  try {
    const updated = await Staff.findByIdAndUpdate(id, payloadToDocFields(payload, {}), {
      new: true,
      runValidators: true,
    })
      .populate("departmentId", "name")
      .populate("designationId", "name")
      .populate("roleId", "name")
      .lean();

    if (!updated) throw new ApiError(404, "Staff not found");

    return toResponse(
      updated,
      updated.departmentId?.name ?? "",
      updated.designationId?.name ?? ""
    );
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0];
      if (field === "email") throw new ApiError(409, "A staff member with this email already exists");
      throw new ApiError(409, "Duplicate staff record");
    }
    throw err;
  }
};

export const deleteStaff = async (id) => {
  const deleted = await Staff.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Staff not found");
};
