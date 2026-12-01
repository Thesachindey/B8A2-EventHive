import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import validateRequest from "../../middlewares/validateRequest";
import { eventController } from "./event.controller";
import {
  createEventValidationSchema,
  updateEventValidationSchema,
} from "./event.validation";

const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  validateRequest(createEventValidationSchema),
  eventController.createEvent
);

eventRouter.get("/", eventController.getAllEvents);
eventRouter.get("/:id", eventController.getSingleEvent);

eventRouter.patch(
  "/:id",
  authMiddleware.verifyToken,
  validateRequest(updateEventValidationSchema),
  eventController.updateEvent
);

eventRouter.delete(
  "/:id",
  authMiddleware.verifyToken,
  eventController.deleteEvent
);

export default eventRouter;
