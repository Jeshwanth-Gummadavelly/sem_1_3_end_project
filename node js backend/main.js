import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./db.js";
import {
  makePayment,
  fetchPayments,
} from "./controller.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.put("/payment", makePayment);

app.get("/payments", fetchPayments);

const PORT = process.env.PORT || 8081;

app.listen(PORT, () => {
  console.log(
    `Payment Service Running On Port ${PORT}`
  );
});