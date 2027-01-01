import "dotenv/config";
import app from "../backend/app.js";
import connectDB from "../backend/db/connectDB.js";

let mongoConnection;

export default async function handler(req, res) {
  if (!mongoConnection) {
    mongoConnection = connectDB().catch((error) => {
      mongoConnection = null;
      throw error;
    });
  }
  await mongoConnection;
  return app(req, res);
}
