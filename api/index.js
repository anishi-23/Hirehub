import "dotenv/config";
import app from "../backend/app.js";
import connectDB from "../backend/db/connectDB.js";

let mongoConnection;

async function ensureDatabase() {
  if (!mongoConnection) {
    mongoConnection = connectDB().catch((error) => {
      mongoConnection = null;
      throw error;
    });
  }
  return mongoConnection;
}

export default async function handler(req, res) {
  const urlPath = req.url?.split("?")[0] || "/";
  if (urlPath === "/api/health") {
    try {
      await ensureDatabase();
      return res.json({ success: true, message: "HireHub API is running", db: "connected" });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "HireHub API is running, but database connection failed.",
        error: error.message,
      });
    }
  }

  try {
    await ensureDatabase();
  } catch (error) {
    console.error("Database connection error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Database connection failed.",
    });
  }

  return app(req, res);
}
