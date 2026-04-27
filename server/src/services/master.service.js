import { MasterItem, MASTER_TYPES } from "../models/MasterItem.model.js";
import { ApiError } from "../utils/ApiError.js";

const toResponseItem = (item) => ({
  id: String(item._id),
  type: item.type,
  name: item.name,
  isActive: item.isActive,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

const normalizedRegex = (name) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");

export const listMasters = async (type) => {
  if (type) {
    const items = await MasterItem.find({ type }).sort({ name: 1 });
    return { [type]: items.map(toResponseItem) };
  }

  const items = await MasterItem.find({ type: { $in: MASTER_TYPES } }).sort({ name: 1 });
  return MASTER_TYPES.reduce((acc, masterType) => {
    acc[masterType] = items.filter((item) => item.type === masterType).map(toResponseItem);
    return acc;
  }, {});
};

export const createMaster = async ({ type, name }) => {
  const cleanName = name.trim();
  const duplicate = await MasterItem.findOne({ type, name: normalizedRegex(cleanName) }).select("_id");
  if (duplicate) throw new ApiError(409, `${type.slice(0, -1)} already exists`);

  const item = await MasterItem.create({ type, name: cleanName });
  return toResponseItem(item);
};

export const updateMaster = async ({ type, id, name, isActive }) => {
  const item = await MasterItem.findOne({ _id: id, type });
  if (!item) throw new ApiError(404, "Master item not found");

  if (typeof name === "string") {
    const cleanName = name.trim();
    const duplicate = await MasterItem.findOne({
      _id: { $ne: id },
      type,
      name: normalizedRegex(cleanName),
    }).select("_id");
    if (duplicate) throw new ApiError(409, `${type.slice(0, -1)} already exists`);
    item.name = cleanName;
  }

  if (typeof isActive === "boolean") item.isActive = isActive;
  await item.save();
  return toResponseItem(item);
};

export const deleteMaster = async ({ type, id }) => {
  const item = await MasterItem.findOneAndDelete({ _id: id, type });
  if (!item) throw new ApiError(404, "Master item not found");
};
