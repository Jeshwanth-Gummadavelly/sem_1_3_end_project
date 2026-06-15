import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";

import { connectMongo } from "./config/db.js";
import descriptionRoutes from "./routes/descriptionRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import { seedDescriptions } from "./services/seedService.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5100;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "taskservices" });
});

app.use("/api/descriptions", descriptionRoutes);
app.use("/api/search", searchRoutes);

await connectMongo();
await seedDescriptions();

app.listen(port, () => {
  console.log(`Task/search service running on http://localhost:${port}`);
});
