import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import { User } from "../src/models/User.model.js";

const seedUsers = [
  {
    name: "System Admin",
    email: "admin@school.com",
    password: "Admin@123",
    role: "Admin",
    isActive: true,
  },
  {
    name: "Default Teacher",
    email: "teacher@school.com",
    password: "Teacher@123",
    role: "Teacher",
    isActive: true,
  },
  {
    name: "Default Staff",
    email: "staff@school.com",
    password: "Staff@123",
    role: "Staff",
    isActive: true,
  },
];

const upsertUser = async (payload) => {
  const existing = await User.findOne({ email: payload.email.toLowerCase() }).select("_id");
  if (existing) {
    await User.updateOne(
      { _id: existing._id },
      {
        $set: {
          name: payload.name,
          role: payload.role,
          isActive: payload.isActive,
        },
      }
    );
    // eslint-disable-next-line no-console
    console.log(`Updated user: ${payload.email}`);
    return;
  }

  await User.create(payload);
  // eslint-disable-next-line no-console
  console.log(`Created user: ${payload.email}`);
};

const run = async () => {
  try {
    await connectDB();
    for (const user of seedUsers) {
      // Sequential writes keep logs deterministic and simple.
      // eslint-disable-next-line no-await-in-loop
      await upsertUser(user);
    }
    // eslint-disable-next-line no-console
    console.log("Seed completed.");
    process.exitCode = 0;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

await run();
