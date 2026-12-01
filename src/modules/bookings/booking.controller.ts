import { RequestHandler } from "express";
import { parseId } from "../../utils/parseId";
import { bookingService } from "./booking.service";

const createBooking: RequestHandler = async (req, res, next) => {
  try {
    const result = await bookingService.createBooking(req.body, req.user!.id);

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getUserBookings: RequestHandler = async (req, res, next) => {
  try {
    const result = await bookingService.getUserBookings(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const result = await bookingService.cancelBooking(id, req.user!.id);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
