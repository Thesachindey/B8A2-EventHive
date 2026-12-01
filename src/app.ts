import cors from "cors";
import express from "express";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import authRouter from "./modules/auth/auth.routes";
import bookingRouter from "./modules/bookings/booking.routes";
import eventRouter from "./modules/events/event.routes";
import { AppError } from "./utils/AppError";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
    data: null,
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.use((req, _res, next) => {
  next(new AppError(404, `Not Found - ${req.originalUrl}`));
});

app.use(globalErrorHandler);

export default app;
