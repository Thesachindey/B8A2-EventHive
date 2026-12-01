import { pool } from "../../config/db";
import {
  ICreateEventPayload,
  IEvent,
  IEventWithOrganizer,
  IUpdateEventPayload,
} from "./event.interface";

interface IEventOrganizerRow extends IEvent {
  organizer_user_id: number;
  organizer_name: string;
  organizer_email: string;
}

const createEvent = async (
  payload: ICreateEventPayload,
  organizerId: number
): Promise<IEvent> => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query<IEvent>(
    `INSERT INTO events (
      title, description, category, date, location,
      total_seats, available_seats, price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING
      id, title, description, category, date, location,
      total_seats, available_seats, price, organizer_id,
      created_at, updated_at`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price.toFixed(2),
      organizerId,
    ]
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  let sql = `
    SELECT
      id, title, description, category, date, location,
      total_seats, available_seats, price, organizer_id,
      created_at, updated_at
    FROM events
  `;
  const params: unknown[] = [];

  if (search && search.trim()) {
    sql += ` WHERE title ILIKE $1 OR description ILIKE $1`;
    params.push(`%${search.trim()}%`);
  }

  sql += ` ORDER BY created_at DESC, id DESC`;

  const result = await pool.query<IEvent>(sql, params);
  return result.rows;
};

const findEventById = async (id: number): Promise<IEvent | null> => {
  const result = await pool.query<IEvent>(
    `SELECT
      id, title, description, category, date, location,
      total_seats, available_seats, price, organizer_id,
      created_at, updated_at
     FROM events
     WHERE id = $1
     LIMIT 1`,
    [id]
  );

  return result.rows[0] ?? null;
};

const findEventByIdWithOrganizer = async (
  id: number
): Promise<IEventWithOrganizer | null> => {
  const result = await pool.query<IEventOrganizerRow>(
    `SELECT
      e.id, e.title, e.description, e.category, e.date, e.location,
      e.total_seats, e.available_seats, e.price, e.organizer_id,
      e.created_at, e.updated_at,
      u.id AS organizer_user_id,
      u.name AS organizer_name,
      u.email AS organizer_email
     FROM events e
     INNER JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1
     LIMIT 1`,
    [id]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_user_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const getConfirmedTicketsSold = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );

  return result.rows[0]?.sold ?? 0;
};

const countConfirmedBookings = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );

  return result.rows[0]?.count ?? 0;
};

const updateEvent = async (
  id: number,
  payload: IUpdateEventPayload & { available_seats?: number }
): Promise<IEvent> => {
  const setClauses: string[] = [];
  const values: unknown[] = [];

  const updatableFields: Array<
    keyof (IUpdateEventPayload & { available_seats?: number })
  > = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "available_seats",
    "price",
  ];

  for (const field of updatableFields) {
    const val = payload[field];
    if (val !== undefined) {
      values.push(field === "price" && typeof val === "number" ? val.toFixed(2) : val);
      setClauses.push(`${field} = $${values.length}`);
    }
  }

  setClauses.push("updated_at = NOW()");
  values.push(id);

  const result = await pool.query<IEvent>(
    `UPDATE events
     SET ${setClauses.join(", ")}
     WHERE id = $${values.length}
     RETURNING
       id, title, description, category, date, location,
       total_seats, available_seats, price, organizer_id,
       created_at, updated_at`,
    values
  );

  return result.rows[0];
};

const deleteEvent = async (id: number): Promise<void> => {
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  findEventById,
  findEventByIdWithOrganizer,
  getConfirmedTicketsSold,
  countConfirmedBookings,
  updateEvent,
  deleteEvent,
};
