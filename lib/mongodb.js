import { MongoClient } from "mongodb";

const databaseName = process.env.MONGODB_DB || "buy_together";
let clientPromise;

function getClientPromise() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MongoDB is not configured. Add MONGODB_URI to your environment.");
  }

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  }

  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }

  return clientPromise;
}

export async function getDatabase() {
  const connectedClient = await getClientPromise();
  return connectedClient.db(databaseName);
}

export async function getCollection(name) {
  if (!name || typeof name !== "string") {
    throw new TypeError("A valid MongoDB collection name is required.");
  }

  const database = await getDatabase();
  return database.collection(name);
}
