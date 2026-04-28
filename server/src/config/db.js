import mongoose from "mongoose";
import { env } from "./env.js";
import { ClassSection } from "../models/ClassSection.model.js";

/**
 * Older deployments created a unique index on `className` alone. That blocks
 * multiple rows with the same class (e.g. "12") and different sections ("Arts" vs "Med").
 * Drop that stale index so only the compound unique { className, sections } applies.
 */
async function syncClassSectionIndexes() {
  const coll = ClassSection.collection;
  const indexes = await coll.indexes();
  for (const idx of indexes) {
    if (idx.name === "_id_") continue;
    const keys = Object.keys(idx.key || {});
    if (keys.length === 1 && keys[0] === "className" && idx.unique) {
      try {
        await coll.dropIndex(idx.name);
        // eslint-disable-next-line no-console
        console.log(`Dropped stale unique index on className (${idx.name})`);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn("Could not drop legacy className index:", err.message);
      }
    }
  }
  await ClassSection.syncIndexes();
}

export const connectDB = async () => {
  await mongoose.connect(env.mongoUri);
  await syncClassSectionIndexes();
};
