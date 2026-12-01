import { pool } from "../../config/db";
import { UserRole } from "../../types/express";
import { ISafeUser, IUser } from "./auth.interface";

const findUserByEmail = async (email: string): Promise<IUser | null> => {
  const result = await pool.query<IUser>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [email]
  );

  return result.rows[0] ?? null;
};

const createUser = async (payload: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<ISafeUser> => {
  const result = await pool.query<ISafeUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [payload.name, payload.email, payload.password, payload.role]
  );

  return result.rows[0];
};

export const authRepository = {
  findUserByEmail,
  createUser,
};
