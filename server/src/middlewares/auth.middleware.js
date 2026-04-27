import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { User } from "../models/User.model.js";

const extractToken = (req) => {
  const authorization = req.headers.authorization || "";
  if (authorization.startsWith("Bearer ")) {
    return authorization.slice(7).trim();
  }
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
};

export const verifyToken = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next(new ApiError(401, "Authentication token is required"));

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.userId).select(
      "_id name email role isActive lastLogin createdAt updatedAt"
    );

    if (!user || !user.isActive) {
      return next(new ApiError(401, "Invalid or inactive account"));
    }

    req.auth = { userId: String(user._id), role: user.role };
    req.user = user;
    return next();
  } catch (_error) {
    return next(new ApiError(401, "Invalid or expired token"));
  }
};

export const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.auth?.role) {
    return next(new ApiError(401, "Unauthorized"));
  }

  if (!roles.includes(req.auth.role)) {
    return next(new ApiError(403, "Forbidden: insufficient role permissions"));
  }

  return next();
};
