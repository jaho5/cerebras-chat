/**
 * Database Connection and Initialization
 * Handles SQLite database setup and provides connection singleton
 */

import Database from 'better-sqlite3';
import { readFileSync, mkdirSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file path - stored in project root under .data/
const DB_PATH = join(process.cwd(), '.data', 'chats.db');

let db = null;

/**
 * Get or create database connection (singleton pattern)
 * @returns {Database.Database} SQLite database instance
 */
export function getDatabase() {
  if (!db) {
    // Ensure .data directory exists
    const dataDir = join(process.cwd(), '.data');
    if (!existsSync(dataDir)) {
      mkdirSync(dataDir, { recursive: true });
    }

    // Create database connection
    db = new Database(DB_PATH, { verbose: console.log });

    // Enable foreign keys
    db.pragma('foreign_keys = ON');

    // Initialize schema
    initializeSchema(db);

    console.log(`[Database] Initialized at ${DB_PATH}`);
  }

  return db;
}

/**
 * Initialize database schema from schema.sql
 * @param {Database.Database} database - SQLite database instance
 */
function initializeSchema(database) {
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf-8');

  // Execute schema (split by semicolon and execute each statement)
  const statements = schema.split(';').filter(s => s.trim());

  for (const statement of statements) {
    if (statement.trim()) {
      database.exec(statement);
    }
  }

  console.log('[Database] Schema initialized');
}

/**
 * Close database connection
 */
export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    console.log('[Database] Connection closed');
  }
}

/**
 * Execute a transaction
 * @param {Function} callback - Function to execute within transaction
 * @returns {any} Result of the callback
 */
export function executeTransaction(callback) {
  const database = getDatabase();
  const transaction = database.transaction(callback);
  return transaction();
}
