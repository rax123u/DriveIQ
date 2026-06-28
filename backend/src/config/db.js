import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'driveiq_db',
};

let pool = null;
let isDbConnected = false;

export async function initializeDatabase() {
  try {
    // 1. First attempt to connect without database name to ensure the database itself exists
    const connection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
    });

    console.log(`[Database] Connected to MySQL server at ${dbConfig.host}:${dbConfig.port}`);
    
    // 2. Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await connection.end();
    
    // 3. Create connection pool with database selected
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    // 4. Test connection and create table
    const testConn = await pool.getConnection();
    console.log(`[Database] Using database: ${dbConfig.database}`);

    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS vehicles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vehicle_name VARCHAR(100) NOT NULL,
        purchase_price DECIMAL(15, 2) NOT NULL,
        annual_mileage INT NOT NULL,
        fuel_efficiency DECIMAL(5, 2) NOT NULL,
        fuel_price DECIMAL(6, 2) NOT NULL,
        annual_maintenance DECIMAL(15, 2) NOT NULL,
        total_annual_cost DECIMAL(15, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    await testConn.query(createTableQuery);
    testConn.release();
    
    isDbConnected = true;
    console.log('[Database] Schema initialized successfully ("vehicles" table is ready)');
  } catch (error) {
    isDbConnected = false;
    console.error('\n========================================================================');
    console.error('[DATABASE CONNECTION ERROR] Could not connect to MySQL.');
    console.error(`Host: ${dbConfig.host}:${dbConfig.port}`);
    console.error(`User: ${dbConfig.user}`);
    console.error(`Error details: ${error.message}`);
    console.error('------------------------------------------------------------------------');
    console.error('ACTION REQUIRED: Please verify your local MySQL server is running');
    console.error('and credentials match the settings in "backend/.env".');
    console.error('========================================================================\n');
  }
}

// Helper wrapper to execute queries safely
export async function query(sql, params) {
  if (!isDbConnected || !pool) {
    throw new Error('Database is not connected. Please ensure MySQL is running and configured.');
  }
  const [results] = await pool.execute(sql, params);
  return results;
}

export function getDbStatus() {
  return {
    connected: isDbConnected,
    host: dbConfig.host,
    port: dbConfig.port,
    database: dbConfig.database,
    user: dbConfig.user,
  };
}
