import { MongoClient, type Db } from "mongodb"

const options = {}

let client: MongoClient | null = null
let clientPromise: Promise<MongoClient> | null = null

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

function getClientPromise(): Promise<MongoClient> {
  // Check for URI at runtime, not at module load
  if (!process.env.MONGODB_URI) {
    throw new Error("Please add your MongoDB URI to .env.local")
  }

  if (clientPromise) {
    return clientPromise
  }

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      client = new MongoClient(process.env.MONGODB_URI, options)
      global._mongoClientPromise = client.connect()
    }
    clientPromise = global._mongoClientPromise
  } else {
    client = new MongoClient(process.env.MONGODB_URI, options)
    clientPromise = client.connect()
  }

  return clientPromise
}

export default { getClientPromise }

export async function getDatabase(): Promise<Db> {
  const mongoClient = await getClientPromise()
  const dbName = process.env.MONGODB_DB_NAME || "ecommerce"
  return mongoClient.db(dbName)
}
