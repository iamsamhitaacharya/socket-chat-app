import express from "express";
import { Server } from "socket.io";
import { createServer } from "http";
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const app = express();
const server = createServer(app);
const io = new Server(server);
const port = 3000;

const __dirname = dirname(fileURLToPath(import.meta.url));

app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'index.html'));
});

io.on("connection", (socket) => {
    console.log("a user connected");
    socket.on("chat message", (msg) => {
        console.log("message: " + msg);
        io.emit("chat message", msg);
    });
    // socket.on("disconnect", () => {
    //     console.log("user disconnected");
    // })
});

server.listen(port, () => {
    console.log(`LISTENING ON PORT ${port}`);
})
