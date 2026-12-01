import { z } from "zod";

const dateStringSchema = z
  .string({ required_error: "Date is required" })
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Date must be a valid ISO date string",
  });

export const createEventValidationSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .trim()
    .min(1, "Title cannot be empty")
    .max(255, "Title is too long"),
  description: z
    .string({ required_error: "Description is required" })
    .trim()
    .min(1, "Description cannot be empty"),
  category: z
    .string({ required_error: "Category is required" })
    .trim()
    .min(1, "Category cannot be empty")
    .max(100, "Category is too long"),
  date: dateStringSchema,
  location: z
    .string({ required_error: "Location is required" })
    .trim()
    .min(1, "Location cannot be empty")
    .max(255, "Location is too long"),
  total_seats: z
    .number({ required_error: "total_seats is required" })
    .int("total_seats must be an integer")
    .positive("total_seats must be greater than 0"),
  price: z
    .number({ required_error: "price is required" })
    .finite("price must be a valid number")
    .min(0, "price must be 0 or greater"),
});

export const updateEventValidationSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty").max(255).optional(),
    description: z.string().trim().min(1, "Description cannot be empty").optional(),
    category: z.string().trim().min(1, "Category cannot be empty").max(100).optional(),
    date: dateStringSchema.optional(),
    location: z.string().trim().min(1, "Location cannot be empty").max(255).optional(),
    total_seats: z
      .number()
      .int("total_seats must be an integer")
      .positive("total_seats must be greater than 0")
      .optional(),
    price: z
      .number()
      .finite("price must be a valid number")
      .min(0, "price must be 0 or greater")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one updatable field is required",
  });
