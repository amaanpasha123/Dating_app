import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { auth } from "./routes/auth.js";
import { profile } from "./routes/profile.js";
import { users } from "./routes/user.js";
import {requests} from "./routes/request.js"

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => { res.send("working"); });
app.use("/api/auth", auth);
app.use("/api/profile", profile);
app.use("/api/users", users);
app.use("/api/requests", requests);

// must stay below the routes
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("SERVER ERROR:", err);
  res.status(500).json({ error: err?.message ?? err?.error?.message ?? "Server error" });
});

await mongoose.connect(process.env.MONGODB_URI!);
app.listen(3000, () => console.log("Server running on port 3000"));