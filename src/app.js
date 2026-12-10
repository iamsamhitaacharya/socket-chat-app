import express from "express";
// import { Server } from "socket.io";
import { createServer } from "node:http";

const app = express();
const server = createServer(app);
const port = 3000;
app.listen(port, () => {
    console.log(`LISTENING ON PORT ${port}`);
});
app.get("/", (req,res) => {
    res.send("<h1>hello world</h1>");
});
