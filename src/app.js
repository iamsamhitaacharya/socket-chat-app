import express from "express";
import { Server } from "socket.io";
import { createServer } from "http";
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from "sqlite3";
import {open} from "sqlite";

//open the database file
const db=await open({
    filename: "chat.db",
    driver: sqlite3.Database
});

//create our "messages" table 
await db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_offset TEXT UNIQUE,
    content TEXT
    );
`);

const app = express();
const server = createServer(app);
const io = new Server(server, {
    connectionStateRecovery: {}
});
const port = 3000;

const __dirname = dirname(fileURLToPath(import.meta.url));

app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'index.html'));
});

io.on("connection", async (socket) => {
    console.log("a user connected | recovered:", socket.recovered);
    socket.on("chat message", async (msg) => {
       
        let result;
        try{
            //store the message in the database
            result = await db.run(`INSERT INTO messages (content) VALUES (?)`, msg);  
             console.log("message: " + msg);
            io.emit("chat message", msg, result.lastID);
        }catch(e){
            console.error("INSERT error:", e);
            return;
        }
        //include the offset with the message
   
        
    });
    // socket.on("disconnect", () => {
    //     console.log("user disconnected");
    // })
    if(!socket.recovered){
        //if the connection state recovery was not succesful
    try {
      await db.each('SELECT id, content FROM messages WHERE id > ?',
        [socket.handshake.auth.serverOffset || 0],
        (_err, row) => {
          socket.emit('chat message', row.content, row.id);
        }
      )
    }catch(e){
        console.error("SELECT error:", e);
        return;
    }
    }
});

server.listen(port, () => {
    console.log(`LISTENING ON PORT ${port}`);
})
