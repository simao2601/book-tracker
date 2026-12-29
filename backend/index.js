import bookRoutes from "./routes/bookRoutes.js";
import express from "express";
import { connectDB } from "./config/db.js";

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use("/api/books", bookRoutes);

app.get("/", (req, res) => {
  res.send("Book Tracker API is running");
});

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exit(1);
}