import { z } from "zod";

export const createBookingValidationSchema = z.object({
  event_id: z
    .number({ required_error: "event_id is required" })
    .int("event_id must be an integer")
    .positive("event_id must be a positive integer"),
  tickets_booked: z
    .number({ required_error: "tickets_booked is required" })
    .int("tickets_booked must be an integer")
    .positive("Must be at least 1"),
});
