import express from "express";
import { Server } from "socket.io";
import { createServer } from "http";
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import { availableParallelism } from 'node:os';
import cluster from 'node:cluster';
import { createAdapter, setupPrimary } from '@socket.io/cluster-adapter';

if (cluster.isPrimary) {
    const numCPUs = availableParallelism();
    // create one worker per available core
    for (let i = 0; i < numCPUs; i++) {
        cluster.fork({
            PORT: 3000 + i
        });
    }

    // set up the adapter on the primary thread
    setupPrimary();
} else {
    // open the database file
    const db = await open({
        filename: "chat.db",
        driver: sqlite3.Database
    });

    // create our "messages" table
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
        connectionStateRecovery: {},
        // set up the adapter on each worker thread
        adapter: createAdapter()
    });

    const __dirname = dirname(fileURLToPath(import.meta.url));

    app.get('/', (req, res) => {
        res.sendFile(join(__dirname, 'index.html'));
    });

    io.on("connection", async (socket) => {
        console.log(`a user connected on port ${process.env.PORT} | recovered:`, socket.recovered);

        socket.on("chat message", async (msg, clientOffset, callback) => {
            let result;
            try {
                result = await db.run(
                    `INSERT INTO messages (content, client_offset) VALUES (?, ?)`,
                    msg,
                    clientOffset
                );
                console.log(`[Port ${process.env.PORT}] message: ${msg}`);
            } catch (e) {
                if (e.errno === 19 /* SQLITE_CONSTRAINT */) {
                    callback();
                } else {
                    console.error("INSERT error:", e);
                }
                return;
            }
            io.emit("chat message", msg, result.lastID);
            callback();
        });

        if (!socket.recovered) {
            try {
                await db.each(
                    'SELECT id, content FROM messages WHERE id > ?',
                    [socket.handshake.auth.serverOffset || 0],
                    (_err, row) => {
                        socket.emit('chat message', row.content, row.id);
                    }
                );
            } catch (e) {
                console.error("SELECT error:", e);
                return;
            }
        }
    });

    // each worker will listen on a distinct port
    const port = process.env.PORT;

    server.listen(port, () => {
        console.log(`server running at http://localhost:${port}`);
    });
}