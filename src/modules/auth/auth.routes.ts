import { Router } from "express";
import validateRequest from "../../middlewares/validateRequest";
import { authController } from "./auth.controller";
import {
  loginValidationSchema,
  signupValidationSchema,
} from "./auth.validation";

const authRouter = Router();

authRouter.post(
  "/signup",
  validateRequest(signupValidationSchema),
  authController.signup
);
authRouter.post(
  "/login",
  validateRequest(loginValidationSchema),
  authController.login
);

export default authRouter;
