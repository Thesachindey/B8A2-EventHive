import { AppError } from "../../utils/AppError";
import { eventRepository } from "../events/event.repository";
import { ICreateBookingPayload } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const createBooking = async (
  payload: ICreateBookingPayload,
  userId: number
) => {
  const event = await eventRepository.findEventById(payload.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === userId) {
    throw new AppError(
      403,
      "Organizers cannot book tickets for their own events"
    );
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(
      400,
      "Cannot book tickets for an event that has already passed"
    );
  }

  if (event.available_seats < payload.tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const totalPrice = (Number(event.price) * payload.tickets_booked).toFixed(2);

  return await bookingRepository.createBooking({
    eventId: event.id,
    attendeeId: userId,
    ticketsBooked: payload.tickets_booked,
    totalPrice,
  });
};

const getUserBookings = async (userId: number) => {
  return await bookingRepository.getBookingsByAttendee(userId);
};

const cancelBooking = async (bookingId: number, userId: number) => {
  const booking =
    await bookingRepository.findBookingByIdWithEventDate(bookingId);
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.attendee_id !== userId) {
    throw new AppError(
      403,
      "Forbidden: You can only cancel your own bookings"
    );
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw new AppError(
      400,
      "Cannot cancel a booking after the event has already passed"
    );
  }

  return await bookingRepository.cancelBooking({
    bookingId: booking.id,
    eventId: booking.event_id,
    ticketsBooked: booking.tickets_booked,
  });
};

export const bookingService = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
