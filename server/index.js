// server/index.js
// Standalone Socket.IO server — run with: node server/index.js
// Keeps real-time collab fully decoupled from Next.js

const { createServer } = require('http')
const { Server } = require('socket.io')

const PORT = process.env.SOCKET_PORT || 3001

const httpServer = createServer((req, res) => {
  res.writeHead(200)
  res.end('Notevo Socket Server')
})

const io = new Server(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

// Track which users are editing which notes
const noteRooms = new Map() // noteId → Set<socketId>

io.on('connection', (socket) => {
  // ── Join note room ──────────────────────────
  socket.on('note:join', ({ noteId, userId, userName }) => {
    socket.join(`note:${noteId}`)

    if (!noteRooms.has(noteId)) noteRooms.set(noteId, new Map())
    noteRooms.get(noteId).set(socket.id, { userId, userName })

    // Tell everyone else in the room who's here
    socket.to(`note:${noteId}`).emit('note:presence', {
      users: [...noteRooms.get(noteId).values()],
    })
  })

  // ── Leave note room ──────────────────────────
  socket.on('note:leave', ({ noteId }) => {
    socket.leave(`note:${noteId}`)
    if (noteRooms.has(noteId)) {
      noteRooms.get(noteId).delete(socket.id)
    }
  })

  // ── Real-time note update ──────────────────
  // Broadcast to other editors, not sender
  socket.on('note:update', (payload) => {
    socket.to(`note:${payload.noteId}`).emit('note:update', payload)
  })

  // ── Title change ───────────────────────────
  socket.on('note:title', (payload) => {
    socket.to(`note:${payload.noteId}`).emit('note:title', payload)
  })

  // ── Cursor position ────────────────────────
  socket.on('note:cursor', (payload) => {
    socket.to(`note:${payload.noteId}`).emit('note:cursor', payload)
  })

  // ── Disconnection cleanup ──────────────────
  socket.on('disconnect', () => {
    for (const [noteId, users] of noteRooms.entries()) {
      if (users.has(socket.id)) {
        users.delete(socket.id)
        io.to(`note:${noteId}`).emit('note:presence', {
          users: [...users.values()],
        })
      }
    }
  })
})

httpServer.listen(PORT, () => {
  console.log(`Notevo Socket.IO server running on port ${PORT}`)
})// Server started successfully
