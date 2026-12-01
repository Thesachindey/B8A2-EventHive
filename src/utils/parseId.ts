import { AppError } from "./AppError";

export const parseId = (
  rawId: string | string[] | undefined,
  field = "id"
): number => {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;

  if (!value || !/^\d+$/.test(value)) {
    throw new AppError(400, `Invalid ${field} parameter`, [
      { field, message: "Must be a valid positive integer" },
    ]);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new AppError(400, `Invalid ${field} parameter`, [
      { field, message: "Must be a valid positive integer" },
    ]);
  }

  return parsed;
};
