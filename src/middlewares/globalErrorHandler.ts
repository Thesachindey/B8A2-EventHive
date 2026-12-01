import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError, IFieldError } from "../utils/AppError";

interface PgError extends Error {
  code?: string;
}

const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof ZodError) {
    const errors: IFieldError[] = err.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors,
    });
  }

  if (err instanceof AppError) {
    const responseBody: {
      success: false;
      message: string;
      errors?: IFieldError[];
    } = {
      success: false,
      message: err.message,
    };

    if (err.errors && err.errors.length > 0) {
      responseBody.errors = err.errors;
    }

    return res.status(err.statusCode).json(responseBody);
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  const pgErr = err as PgError;
  if (pgErr && typeof pgErr.code === "string") {
    if (pgErr.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Resource already exists",
      });
    }
    if (pgErr.code === "22P02" || pgErr.code === "23514" || pgErr.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Invalid request data",
      });
    }
  }

  console.error("Unhandled Error:", err);

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;
