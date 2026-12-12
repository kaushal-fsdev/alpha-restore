// Creates the database, tables and sample data from ../database.sql
// Run with:  npm run db:setup
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const here = path.dirname(fileURLToPath(import.meta.url));
const sqlFile = path.resolve(here, '../../database.sql');

try {
  const sql = fs.readFileSync(sqlFile, 'utf8');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
  });
  await conn.query(sql);
  await conn.end();
  console.log('Database ready. Tables and sample data were created.');
} catch (err) {
  console.error('Database setup failed:', err.message);
  process.exit(1);
}