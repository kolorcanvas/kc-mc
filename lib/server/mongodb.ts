import { MongoClient, type Collection, type Document } from "mongodb";

declare global {
  var _mcMongoClientPromise: Promise<MongoClient> | undefined;
  var _mcIndexesEnsuredV4: boolean | undefined;
}

const DB_NAME = process.env.MC_MONGODB_DB || "machine_colorants";

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MC_MONGODB_URL;
  if (!uri) {
    throw new Error("MC_MONGODB_URL is not configured in environment variables.");
  }
  if (!globalThis._mcMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalThis._mcMongoClientPromise = client.connect();
  }
  return globalThis._mcMongoClientPromise;
}

async function ensureIndexes(client: MongoClient) {
  if (globalThis._mcIndexesEnsuredV4) return;
  const db = client.db(DB_NAME);
  await Promise.all([
    db.collection("experiments").createIndex({ batchCode: 1 }, { unique: true }),
    db.collection("experiments").createIndex({ studioPage: 1, updatedAt: -1 }),
    db.collection("raw_materials").createIndex({ slug: 1 }, { unique: true }),
    db.collection("raw_materials").createIndex({ category: 1, code: 1 }),
    db.collection("commercial_colorants").createIndex({ slug: 1 }, { unique: true }),
    db.collection("commercial_colorants").createIndex({ colorFamily: 1, brand: 1, code: 1 }),
    db.collection("material_prices").createIndex({ slug: 1 }, { unique: true }),
    db.collection("material_prices").createIndex({ category: 1, code: 1 }),
    db.collection("viscoqc_runs").createIndex({ runKey: 1 }, { unique: true }),
    db.collection("viscoqc_runs").createIndex({ createdAt: -1 }),
  ]);
  globalThis._mcIndexesEnsuredV4 = true;
}

export async function getCollection<T extends Document = Document>(
  name:
    | "experiments"
    | "raw_materials"
    | "commercial_colorants"
    | "material_prices"
    | "viscoqc_runs"
): Promise<Collection<T>> {
  const client = await getMongoClient();
  await ensureIndexes(client);
  return client.db(DB_NAME).collection<T>(name);
}
