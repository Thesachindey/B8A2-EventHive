import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import validateRequest from "../../middlewares/validateRequest";
import { bookingController } from "./booking.controller";
import { createBookingValidationSchema } from "./booking.validation";

const bookingRouter = Router();

bookingRouter.post(
  "/",
  authMiddleware.verifyToken,
  validateRequest(createBookingValidationSchema),
  bookingController.createBooking
);

bookingRouter.get(
  "/",
  authMiddleware.verifyToken,
  bookingController.getUserBookings
);

bookingRouter.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBooking
);

export default bookingRouter;
