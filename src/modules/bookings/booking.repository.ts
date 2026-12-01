import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import {
  IBooking,
  IBookingWithEvent,
  IBookingWithEventDate,
} from "./booking.interface";

interface IBookingEventRow {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
}

const createBooking = async (payload: {
  eventId: number;
  attendeeId: number;
  ticketsBooked: number;
  totalPrice: string;
}): Promise<IBooking> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const seatUpdate = await client.query<{ id: number }>(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2 AND available_seats >= $1
       RETURNING id`,
      [payload.ticketsBooked, payload.eventId]
    );

    if (seatUpdate.rowCount === 0) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const result = await client.query<IBooking>(
      `INSERT INTO bookings (
        event_id, attendee_id, tickets_booked, total_price, status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING
        id, event_id, attendee_id, tickets_booked,
        total_price, status, created_at, updated_at`,
      [
        payload.eventId,
        payload.attendeeId,
        payload.ticketsBooked,
        payload.totalPrice,
      ]
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getBookingsByAttendee = async (
  attendeeId: number
): Promise<IBookingWithEvent[]> => {
  const result = await pool.query<IBookingEventRow>(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const findBookingByIdWithEventDate = async (
  bookingId: number
): Promise<IBookingWithEventDate | null> => {
  const result = await pool.query<IBookingWithEventDate>(
    `SELECT
      b.id,
      b.event_id,
      b.attendee_id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      b.updated_at,
      e.date AS event_date
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     WHERE b.id = $1
     LIMIT 1`,
    [bookingId]
  );

  return result.rows[0] ?? null;
};

const cancelBooking = async (payload: {
  bookingId: number;
  eventId: number;
  ticketsBooked: number;
}): Promise<IBooking> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query<IBooking>(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1 AND status = 'confirmed'
       RETURNING
         id, event_id, attendee_id, tickets_booked,
         total_price, status, created_at, updated_at`,
      [payload.bookingId]
    );

    if (bookingResult.rowCount === 0) {
      throw new AppError(409, "Booking is already cancelled");
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [payload.ticketsBooked, payload.eventId]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingRepository = {
  createBooking,
  getBookingsByAttendee,
  findBookingByIdWithEventDate,
  cancelBooking,
};
