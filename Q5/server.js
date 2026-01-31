import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import { PollSystem } from "./server/pollSystem.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.urlencoded({extended: true}));
app.use(express.static("public"));

// Routes
// Home - Choose role
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "/public/index.html"));
});

// Admin page
app.get("/admin", (req, res) => {
    res.sendFile(path.join(__dirname, "/public/admin.html"));
});

// User page
app.get("/user/", (req, res) => {
    res.sendFile(path.join(__dirname, "/public/user.html"));
});

// Setup and run poll system
const pollSystem = new PollSystem(io);
pollSystem.runPollSystem(io);

// Run server at port 3000
server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});