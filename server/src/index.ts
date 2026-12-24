import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { auth } from "./routes/auth.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => { res.send("working"); });
app.use("/api/auth", auth);

await mongoose.connect(process.env.MONGODB_URI!);
app.listen(3000, () => console.log("Server running on port 3000"));