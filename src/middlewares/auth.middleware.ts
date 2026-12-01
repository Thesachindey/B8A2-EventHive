import { NextFunction, Request, RequestHandler, Response } from "express";
import { UserRole } from "../types/express";
import { AppError } from "../utils/AppError";
import { jwtHelpers } from "../utils/jwtHelpers";

const verifyToken: RequestHandler = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.trim()) {
      throw new AppError(401, "Access denied. Authentication token is missing");
    }

    const trimmed = authHeader.trim();
    const token = /^Bearer\s+/i.test(trimmed)
      ? trimmed.replace(/^Bearer\s+/i, "").trim()
      : trimmed;

    if (!token) {
      throw new AppError(401, "Access denied. Authentication token is missing");
    }

    const decoded = jwtHelpers.verifyToken(token);
    if (
      !decoded ||
      typeof decoded.id !== "number" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      throw new AppError(401, "Invalid or expired token");
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    return next(new AppError(401, "Invalid or expired token"));
  }
};

const authorizedRoles = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(403, "Forbidden: You do not have permission for this action")
      );
    }

    next();
  };
};

export const authMiddleware = { verifyToken, authorizedRoles };
