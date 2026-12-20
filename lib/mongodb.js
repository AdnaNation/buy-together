import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB || "buy_together";

if (!uri && process.env.NODE_ENV === "production") {
  throw new Error("MONGODB_URI is required in production.");
}

let client;
let clientPromise;

if (uri) {
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      client = new MongoClient(uri);
      global._mongoClientPromise = client.connect();
    }
    clientPromise = global._mongoClientPromise;
  } else {
    client = new MongoClient(uri);
    clientPromise = client.connect();
  }
}

export async function getDatabase() {
  if (!clientPromise) {
    throw new Error("MongoDB is not configured. Add MONGODB_URI to your environment.");
  }

  const connectedClient = await clientPromise;
  return connectedClient.db(databaseName);
}

export async function getCollection(name) {
  if (!name || typeof name !== "string") {
    throw new TypeError("A valid MongoDB collection name is required.");
  }

  const database = await getDatabase();
  return database.collection(name);
}
