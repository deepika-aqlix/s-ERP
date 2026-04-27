import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import { User } from "../src/models/User.model.js";

const log = (name, passed, detail = "") => {
  const status = passed ? "PASS" : "FAIL";
  // eslint-disable-next-line no-console
  console.log(`[${status}] ${name}${detail ? ` - ${detail}` : ""}`);
};

const run = async () => {
  const unique = Date.now();
  const adminEmail = `admin-${unique}@school.test`;
  const staffEmail = `staff-${unique}@school.test`;
  const password = "StrongPass123!";

  try {
    await mongoose.connect(env.mongoUri);

    await User.deleteMany({ email: { $in: [adminEmail, staffEmail] } });
    await User.create([
      {
        name: "ERP Admin",
        email: adminEmail,
        password,
        role: "Admin",
        isActive: true,
      },
      {
        name: "ERP Staff",
        email: staffEmail,
        password,
        role: "Staff",
        isActive: false,
      },
    ]);

    const invalidCreds = await request(app).post("/auth/login").send({
      email: adminEmail,
      password: "WrongPass123!",
    });
    assert.equal(invalidCreds.status, 401);
    log("Invalid credentials", true);

    const disabledUser = await request(app).post("/auth/login").send({
      email: staffEmail,
      password,
    });
    assert.equal(disabledUser.status, 403);
    log("Disabled user blocked", true);

    const loginRes = await request(app).post("/auth/login").send({
      email: adminEmail,
      password,
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.accessToken);
    log("Successful login", true);

    const accessToken = loginRes.body.accessToken;

    const meNoToken = await request(app).get("/auth/me");
    assert.equal(meNoToken.status, 401);
    log("Missing token blocked", true);

    const meTampered = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${accessToken}tampered`);
    assert.equal(meTampered.status, 401);
    log("Tampered token blocked", true);

    const meOk = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    assert.equal(meOk.status, 200);
    assert.equal(meOk.body.user.email, adminEmail);
    log("Valid token /auth/me", true);

    const adminPing = await request(app)
      .get("/auth/admin/ping")
      .set("Authorization", `Bearer ${accessToken}`);
    assert.equal(adminPing.status, 200);
    log("RBAC admin route allowed", true);

    const logoutRes = await request(app)
      .post("/auth/logout")
      .set("Authorization", `Bearer ${accessToken}`);
    assert.equal(logoutRes.status, 200);
    log("Logout endpoint", true);

    // eslint-disable-next-line no-console
    console.log("\nAuth validation completed successfully.");
    process.exitCode = 0;
  } catch (error) {
    log("Auth validation run", false, error.message);
    process.exitCode = 1;
  } finally {
    await User.deleteMany({ email: { $in: [adminEmail, staffEmail] } });
    await mongoose.disconnect();
  }
};

await run();
