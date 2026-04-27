import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";

export const validate = (schema) => (req, _res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (parsed.body) req.body = parsed.body;
    if (parsed.params) req.params = parsed.params;
    // Do not mutate req.query in Express 5 (getter-only implementation).
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return next(new ApiError(400, "Validation failed", error.flatten()));
    }
    return next(error);
  }
};
