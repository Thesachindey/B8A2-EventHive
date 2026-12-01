import pg from "pg";
import config from ".";

const { Pool } = pg;

const isLocalDb =
  config.connection_string.includes("localhost") ||
  config.connection_string.includes("127.0.0.1");

export const pool = new Pool({
  connectionString: config.connection_string,
  ssl: isLocalDb ? false : { rejectUnauthorized: false },
});
