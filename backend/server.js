import "dotenv/config";
import connectDB from "./db/connectDB.js";
import app from "./app.js";

const port = Number(process.env.PORT) || 5000;

await connectDB();
app.listen(port, () => {
  console.log(`HireHub server listening on http://localhost:${port}`);
});
