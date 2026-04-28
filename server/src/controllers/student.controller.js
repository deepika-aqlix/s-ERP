import { asyncHandler } from "../utils/asyncHandler.js";
import * as studentService from "../services/student.service.js";
import { createAuditLog } from "../services/auditLog.service.js";

const getRequestIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || req.ip || "";

export const listStudents = asyncHandler(async (req, res) => {
  const items = await studentService.listStudents({
    q: req.query?.q,
    classSectionId: req.query?.classSectionId,
    section: req.query?.section,
    status: req.query?.status,
  });
  res.status(200).json({ items });
});

export const getStudent = asyncHandler(async (req, res) => {
  const item = await studentService.getStudentById(req.params.id);
  res.status(200).json({ item });
});

export const createStudent = asyncHandler(async (req, res) => {
  const item = await studentService.createStudent(req.body);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Created",
    module: "Students",
    description: `Admitted student "${item.fullName}" (${item.studentCode})`,
    ip: getRequestIp(req),
  });
  res.status(201).json({ item });
});

export const updateStudent = asyncHandler(async (req, res) => {
  const item = await studentService.updateStudent({
    id: req.params.id,
    payload: req.body,
  });
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Updated",
    module: "Students",
    description: `Updated student "${item.fullName}" (${item.studentCode})`,
    ip: getRequestIp(req),
  });
  res.status(200).json({ item });
});

export const deleteStudent = asyncHandler(async (req, res) => {
  await studentService.deleteStudent(req.params.id);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Deleted",
    module: "Students",
    description: "Deleted student record",
    ip: getRequestIp(req),
  });
  res.status(200).json({ message: "Student deleted" });
});

