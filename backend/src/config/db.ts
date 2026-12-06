import { MongoClient, Db } from 'mongodb';
import dns from 'node:dns';
import path from 'path';
import dotenv from 'dotenv';

// Load .env from root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const dnsServers = process.env.MONGODB_DNS_SERVERS
  ?.split(',')
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  dns.setServers(dnsServers);
}

const uri = process.env.MONGODB_URI || '';
const dbName = process.env.DB_NAME || 'bloomguard';

if (!uri) {
  console.warn('⚠️ [MongoDB] MONGODB_URI is not set in environment variables.');
}

let client: MongoClient | null = null;
let dbInstance: Db | null = null;

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (client && dbInstance) {
    return { client, db: dbInstance };
  }

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is missing.');
  }

  try {
    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });

    await client.connect();
    dbInstance = client.db(dbName);

    // Ping to verify
    await dbInstance.command({ ping: 1 });
    console.log(`🌿 [MongoDB Atlas] Connected successfully to database: "${dbName}"`);
    return { client, db: dbInstance };
  } catch (error: any) {
    console.error('❌ [MongoDB Atlas] Connection failed:', error?.message || error);
    throw error;
  }
}

export function getDb(): Db {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call connectToDatabase() first.');
  }
  return dbInstance;
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    dbInstance = null;
  }
}
