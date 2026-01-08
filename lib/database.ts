// Only import mysql at runtime, not at build time
let mysql: any = null;

async function getMysql() {
  if (!mysql) {
    mysql = await import('mysql2/promise');
  }
  return mysql;
}

// Parse DATABASE_URL if provided, otherwise use individual env variables
function getConnectionConfig() {
  let host = '127.0.0.1';
  let port = 3306;
  let user = 'root';
  let password = '';
  let database = 'puissance4';

  if (process.env.DATABASE_URL) {
    // Parse format: mysql://USER:PASSWORD@HOST:PORT/DATABASE
    try {
      const url = new URL(process.env.DATABASE_URL);
      user = url.username || 'root';
      password = url.password || '';
      host = url.hostname || '127.0.0.1';
      port = url.port ? parseInt(url.port) : 3306;
      database = url.pathname.slice(1) || 'puissance4';
    } catch (e) {
      console.warn('Failed to parse DATABASE_URL, using defaults');
    }
  }

  return {
    host: process.env.DB_HOST || host,
    port: parseInt(process.env.DB_PORT || String(port)),
    user: process.env.DB_USER || user,
    password: process.env.DB_PASSWORD || password,
    database: process.env.DB_NAME || database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };
}

let pool: any = null;
let poolInitError: Error | null = null;

export async function getPool() {
  // If already tried and failed, don't retry
  if (poolInitError) {
    throw poolInitError;
  }

  // Only create pool on demand (at runtime, not at build)
  if (!pool) {
    try {
      const mysql2 = await getMysql();
      pool = mysql2.createPool(getConnectionConfig());
    } catch (error) {
      poolInitError = error as Error;
      // Re-throw to let caller handle it
      throw error;
    }
  }
  return pool;
}

export async function testConnection() {
  try {
    const pool = await getPool();
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    return { success: true, message: 'Database connected successfully' };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

