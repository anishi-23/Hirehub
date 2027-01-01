import mongoose from "mongoose";

export default async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGO_URI?.trim();
  if (!mongoUri) {
    throw new Error("MONGO_URI is missing. Copy .env.example to .env and set the database URI.");
  }
  if (!/^mongodb(?:\+srv)?:\/\//i.test(mongoUri)) {
    throw new Error("MONGO_URI must start with mongodb:// or mongodb+srv://.");
  }
  if (/replace_with|your_mongodb_connection_string|<[^>]+>/i.test(mongoUri)) {
    throw new Error("MONGO_URI still contains example placeholders. Set a real MongoDB URI in .env.");
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  } catch (error) {
    const code = error.codeName || error.code || error.name || "unknown error";
    if (code === "ECONNREFUSED" || code === "ECONNRESET") {
      throw new Error(
        "MongoDB connection refused. Start the local MongoDB service or replace MONGO_URI with a valid MongoDB Atlas connection string.",
      );
    }
    if (code === "AtlasError" || code === 8000) {
      throw new Error(
        "MongoDB Atlas authentication failed. Reset the database user's password, update MONGO_URI, and URL-encode reserved password characters.",
      );
    }
    throw new Error(
      `MongoDB connection failed (${code}). Verify MONGO_URI, Atlas database access, and network allowlisting.`,
    );
  }

  console.log("MongoDB connected successfully");
  return mongoose.connection;
}
