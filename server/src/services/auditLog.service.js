import { AuditLog } from "../models/AuditLog.model.js";

const formatTimestamp = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();
  const time = date.toLocaleString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${day} ${month} ${year}, ${time}`;
};

const toResponse = (log) => ({
  id: String(log._id),
  timestamp: formatTimestamp(log.timestamp),
  timestampRaw: log.timestamp,
  user: log.user,
  action: log.action,
  module: log.module,
  description: log.description,   
  ip: log.ip || "",
});

export const createAuditLog = async ({
  userId = null,
  user,
  action,
  module,
  description,
  ip = "",
}) => {
  await AuditLog.create({
    userId,
    user,
    action,
    module,
    description,
    ip,
    timestamp: new Date(),
  });
};

export const listAuditLogs = async ({ module, action, limit = 200 }) => {
  const query = {};
  if (module) query.module = module;
  if (action) query.action = action;

  const logs = await AuditLog.find(query)
    .sort({ timestamp: -1 })
    .limit(Math.min(Number(limit) || 200, 500));

  return logs.map(toResponse);
};
