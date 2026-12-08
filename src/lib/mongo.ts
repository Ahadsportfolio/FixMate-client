import { Db, MongoClient } from "mongodb";

const globalMongo = globalThis as unknown as {
  __fixmateClientMongo?: {
    client: MongoClient;
    clientPromise: Promise<MongoClient>;
  };
};

export function getMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  if (!globalMongo.__fixmateClientMongo) {
    const client = new MongoClient(uri, { maxPoolSize: 10 });
    const clientPromise = client.connect().catch((err) => {
      globalMongo.__fixmateClientMongo = undefined;
      throw err;
    });
    globalMongo.__fixmateClientMongo = { client, clientPromise };
  }

  return globalMongo.__fixmateClientMongo.client;
}

export function getMongoDb(): Db {
  const client = getMongoClient();
  const dbName = process.env.DB_NAME?.trim() || "fixmate";
  return client.db(dbName);
}

export async function getConnectedMongoDb(): Promise<Db> {
  getMongoClient();
  const client = await globalMongo.__fixmateClientMongo!.clientPromise;
  const dbName = process.env.DB_NAME?.trim() || "fixmate";
  return client.db(dbName);
}
