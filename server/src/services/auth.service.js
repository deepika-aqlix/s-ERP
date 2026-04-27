import bcrypt from "bcryptjs";
import crypto from "crypto";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { env } from "../config/env.js";

// One static hash comparison keeps runtime closer for "email not found" vs "wrong password".
const DUMMY_BCRYPT_HASH =
  "$2a$10$6drIjYQZZ3V7Q9A95qV4IeEDXQv6Jf9Xa8j2QENzh6bb4fWn7H/2S";

const getRefreshExpiryDate = () => {
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return new Date(Date.now() + sevenDaysMs);
};

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const timingSafeHashEqual = (leftHash, rightHash) => {
  if (!leftHash || !rightHash) return false;
  const left = Buffer.from(leftHash, "hex");
  const right = Buffer.from(rightHash, "hex");
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
};

const toAuthPayload = (user) => ({ userId: String(user._id), role: user.role });

const getSanitizedUser = (user) => user.toSafeObject();

export const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    "+password +refreshTokenHash +refreshTokenExpiresAt"
  );

  if (!user) {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    throw new ApiError(401, "Invalid credentials");
  }

  const passwordMatch = await user.comparePassword(password);
  if (!passwordMatch) throw new ApiError(401, "Invalid credentials");
  if (!user.isActive) throw new ApiError(403, "User account is disabled");

  const payload = toAuthPayload(user);
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  user.lastLogin = new Date();
  user.refreshTokenHash = hashToken(refreshToken);
  user.refreshTokenExpiresAt = getRefreshExpiryDate();
  await user.save();

  return {
    accessToken,
    refreshToken,
    user: getSanitizedUser(user),
  };
};

export const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.isActive) throw new ApiError(401, "User not found");
  return getSanitizedUser(user);
};

export const rotateRefreshToken = async (token) => {
  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(payload.userId).select(
    "+refreshTokenHash +refreshTokenExpiresAt"
  );
  if (!user || !user.isActive) throw new ApiError(401, "Invalid refresh token");

  const incomingHash = hashToken(token);
  const isHashMatch =
    user.refreshTokenHash &&
    user.refreshTokenExpiresAt &&
    user.refreshTokenExpiresAt > new Date() &&
    timingSafeHashEqual(incomingHash, user.refreshTokenHash);

  if (!isHashMatch) throw new ApiError(401, "Refresh token mismatch");

  const newPayload = toAuthPayload(user);
  const accessToken = signAccessToken(newPayload);
  const refreshToken = signRefreshToken(newPayload);

  user.refreshTokenHash = hashToken(refreshToken);
  user.refreshTokenExpiresAt = getRefreshExpiryDate();
  await user.save();

  return { accessToken, refreshToken };
};

export const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, {
    $set: { refreshTokenHash: null, refreshTokenExpiresAt: null },
  });
};

export const requestPasswordReset = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    "+passwordResetTokenHash +passwordResetExpiresAt"
  );

  // Same response for unknown users prevents account enumeration.
  if (!user) return { message: "If the account exists, reset instructions are sent." };

  const rawToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetTokenHash = hashToken(rawToken);
  user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  // Integration point: send reset email with rawToken.
  return { message: "If the account exists, reset instructions are sent." };
};

export const resetPassword = async ({ token, newPassword }) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select("+password");

  if (!user) throw new ApiError(400, "Invalid or expired reset token");

  user.password = newPassword;
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  user.refreshTokenHash = null;
  user.refreshTokenExpiresAt = null;
  await user.save();
};
