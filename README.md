# Real-Time Socket.IO Chat Application

A real-time, fault-tolerant chat application built with **Node.js**, **Express**, **Socket.IO v4**, and **SQLite**. Built following the official Socket.IO tutorial as a foundational architecture for real-time communication and multi-worker scaling.

## Features

- **Real-Time Bidirectional Messaging:** Instant message broadcasting across all connected clients using custom Socket.IO events (`chat message`).
- **Connection State Recovery:** Automatically restores missed packets and socket state in memory during brief network disconnections.
- **Persistent Message History (SQLite):** Stores chat messages in a local SQLite database (`chat.db`) and synchronizes missed messages upon page reload or reconnection via `serverOffset` tracking.
- **At-Least-Once & Deduplicated Delivery:** Uses client-generated unique offsets (`${socket.id}-${counter}`), acknowledgment callbacks (`ackTimeout` & `retries`), and a `UNIQUE` SQLite constraint (`client_offset`) to prevent lost or duplicate messages during retries.
- **Horizontal Scaling (Multi-Worker):** Uses Node.js `cluster` and `@socket.io/cluster-adapter` to spawn one worker process per CPU core and relay broadcasts seamlessly across ports.

## Tech Stack

- **Backend:** Node.js (ES Modules), Express.js, Socket.IO v4
- **Database:** SQLite (`sqlite` & `sqlite3`)
- **Scaling:** Node.js `cluster` module & `@socket.io/cluster-adapter`
- **Frontend:** Vanilla HTML5, CSS3, and Socket.IO Client

## Project Structure

```text
socket-chat-app/
├── src/
│   ├── app.js          # Express server, Socket.IO handlers, SQLite setup & cluster logic
│   └── index.html      # Client UI and Socket.IO client logic
├── chat.db             # Auto-generated SQLite database (ignored in Git)
├── .gitignore
└── package.json
