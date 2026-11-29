import express from "express";
import { createServer } from "node:http";

import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();
import connectDb from "./config/db.js";
import mongoose from "mongoose";
import connectToSocket from "./controllers/socketManager.js";
import cors from "cors";
import userRoutes from "./routes/user.route.js";

const app = express();
const server = createServer(app);

const io = connectToSocket(server);

app.set("port", process.env.PORT || 8000);
app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));

app.use("/api/v1/users", userRoutes);

const start = async () => {
  connectDb();
  server.listen(app.get("port"), () => {
    console.log(`server is running on http://localhost:${app.get("port")}`);
  });
};

start();
