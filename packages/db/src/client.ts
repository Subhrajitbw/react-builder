import { MongoClient, type Db } from 'mongodb'
const uri    = process.env['MONGODB_URI'] ?? 'mongodb://localhost:27017/react_builder'
const dbName = process.env['MONGODB_DB']  ?? 'react_builder'
declare global { var _mongoClient: MongoClient | undefined }
let client: MongoClient; let db: Db
export async function getDb(): Promise<Db> {
  if (db) return db
  client = globalThis._mongoClient ?? new MongoClient(uri)
  if (!globalThis._mongoClient) {
    await client.connect()
    if (process.env['NODE_ENV'] !== 'production') globalThis._mongoClient = client
  }
  db = client.db(dbName)
  return db
}
