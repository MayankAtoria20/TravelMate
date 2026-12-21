import mysql from "mysql2/promise";

let pool;

export function getDB() {
  if (!pool) throw new Error("Database is not initialized. Call connectDB() first.");
  return pool;
}

export async function connectDB() {
  const required = ["DB_HOST", "DB_USER", "DB_NAME"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length) {
    throw new Error(`Missing MySQL configuration: ${missing.join(", ")}`);
  }

  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    queueLimit: 0,
    charset: "utf8mb4",
    decimalNumbers: true,
    enableKeepAlive: true,
    allowPublicKeyRetrieval: true,
  });

  const connection = await pool.getConnection();

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS trips (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        destination VARCHAR(120) NOT NULL,
        days TINYINT UNSIGNED NOT NULL,
        budget VARCHAR(40) NOT NULL DEFAULT 'Mid-range',
        interests JSON NOT NULL,
        plan JSON NOT NULL,
        travel_details JSON NULL,
        cost_estimate JSON NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_trips_user_created (user_id, created_at),
        CONSTRAINT fk_trips_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Safely add new columns to existing databases.
    // Existing trips and user data will be preserved.

    const [columns] = await connection.execute(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'trips'`
    );

    const existingColumns = columns.map((column) => column.COLUMN_NAME);

    if (!existingColumns.includes("travel_details")) {
      await connection.query(
        "ALTER TABLE trips ADD COLUMN travel_details JSON NULL"
      );
      console.log("Added travel_details column");
    }

    if (!existingColumns.includes("cost_estimate")) {
      await connection.query(
        "ALTER TABLE trips ADD COLUMN cost_estimate JSON NULL"
      );
      console.log("Added cost_estimate column");
    }

    await connection.query(`
      CREATE TABLE IF NOT EXISTS chat_sessions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        title VARCHAR(150) NOT NULL DEFAULT 'New Conversation',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_chat_sessions_user (user_id, updated_at),
        CONSTRAINT fk_chat_sessions_user
          FOREIGN KEY (user_id) REFERENCES users(id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        session_id BIGINT UNSIGNED NOT NULL,
        role ENUM('user', 'assistant') NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_chat_messages_session (session_id, created_at),
        CONSTRAINT fk_chat_messages_session
          FOREIGN KEY (session_id) REFERENCES chat_sessions(id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

  } finally {
    connection.release();
  }

  console.log("MySQL connected; TravelMate tables are ready");

  return pool;
}

export async function closeDB() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}