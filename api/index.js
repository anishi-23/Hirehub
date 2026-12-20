import "dotenv/config";
import app from "../backend/app.js";
import connectDB from "../backend/utils/db.js";

let mongoConnection;

export default async function handler(req, res) {
  if (!mongoConnection) {
    mongoConnection = connectDB();
  }
  await mongoConnection;
  return app(req, res);
}
