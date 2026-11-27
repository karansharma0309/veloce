import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();
import connectDb from "./config/db.js";
import mongoose from "mongoose";
import cors from "cors";

const app = express();
const httpserver = createServer(app);

const io = new Server(httpserver);

app.set("port", process.env.PORT || 8000);

app.get("/home", (req, res) => {
  res.json("hello from the server");
});

const start = async () => {
  connectDb();
  httpserver.listen(app.get("port"), () => {
    console.log(`server is running on http://localhost:${app.get("port")}`);
  });
};

start();
