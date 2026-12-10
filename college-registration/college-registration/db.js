const path = require('path');
require('dotenv').config({ path: [path.join(__dirname, '.env'), path.join(__dirname, 'server.env')] });
const mysql = require('mysql2/promise');

// The password comes from your .env (or server.env) file, never from the code,
// so it doesn't end up on GitHub.
if (!process.env.DB_PASSWORD) {
  console.error('DB_PASSWORD is not set. Put DB_PASSWORD=your_password in the .env file next to server.js.');
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'college_registration',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
