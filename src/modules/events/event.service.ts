import { IAuthUser } from "../../types/express";
import { AppError } from "../../utils/AppError";
import { ICreateEventPayload, IUpdateEventPayload } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (
  payload: ICreateEventPayload,
  organizerId: number
) => {
  return await eventRepository.createEvent(payload, organizerId);
};

const getAllEvents = async (search?: string) => {
  return await eventRepository.getAllEvents(search);
};

const getSingleEvent = async (id: number) => {
  const event = await eventRepository.findEventByIdWithOrganizer(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
};

const updateEvent = async (
  id: number,
  payload: IUpdateEventPayload,
  user: IAuthUser
) => {
  const existingEvent = await eventRepository.findEventById(id);
  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
    throw new AppError(403, "Forbidden: You can only update your own events");
  }

  const updateData: IUpdateEventPayload & { available_seats?: number } = {
    ...payload,
  };

  if (payload.total_seats !== undefined) {
    const soldTickets = await eventRepository.getConfirmedTicketsSold(id);
    const recalculatedSeats = payload.total_seats - soldTickets;

    if (recalculatedSeats < 0) {
      throw new AppError(
        400,
        `total_seats cannot be lower than confirmed tickets already sold (${soldTickets})`
      );
    }

    updateData.available_seats = recalculatedSeats;
  }

  return await eventRepository.updateEvent(id, updateData);
};

const deleteEvent = async (id: number, user: IAuthUser) => {
  const existingEvent = await eventRepository.findEventById(id);
  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
    throw new AppError(403, "Forbidden: You can only delete your own events");
  }

  const confirmedBookings = await eventRepository.countConfirmedBookings(id);
  if (confirmedBookings > 0) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings"
    );
  }

  await eventRepository.deleteEvent(id);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
