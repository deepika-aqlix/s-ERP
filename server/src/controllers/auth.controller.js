import { asyncHandler } from "../utils/asyncHandler.js";
import * as authService from "../services/auth.service.js";
import { env } from "../config/env.js";

const ACCESS_COOKIE = "accessToken";
const REFRESH_COOKIE = "refreshToken";

const cookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: "strict",
  maxAge: maxAgeMs,
});

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie(ACCESS_COOKIE, accessToken, cookieOptions(15 * 60 * 1000));
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(7 * 24 * 60 * 60 * 1000));
};

const clearAuthCookies = (res) => {
  res.clearCookie(ACCESS_COOKIE);
  res.clearCookie(REFRESH_COOKIE);
};

export const login = asyncHandler(async (req, res) => {
  const { accessToken, refreshToken, user } = await authService.login(req.body);
  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json({
    message: "Login successful",
    accessToken,
    refreshToken,
    user,
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.auth.userId);
  res.status(200).json({ user });
});

export const refresh = asyncHandler(async (req, res) => {
  const tokenFromBody = req.body?.refreshToken;
  const tokenFromCookie = req.cookies?.refreshToken;
  const refreshToken = tokenFromBody || tokenFromCookie;
  const { accessToken, refreshToken: newRefreshToken } =
    await authService.rotateRefreshToken(refreshToken);

  setAuthCookies(res, accessToken, newRefreshToken);
  res.status(200).json({ accessToken, refreshToken: newRefreshToken });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.auth.userId);
  clearAuthCookies(res);
  res.status(200).json({ message: "Logged out" });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email);
  res.status(200).json(result);
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  res.status(200).json({ message: "Password reset successful" });
});
