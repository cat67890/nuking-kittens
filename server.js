const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

let gameRooms = {};

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/lobby.html');
});

io.on('connection', (socket) => {
    console.log('A player connected: ' + socket.id);

    socket.on('joinRoom', ({ room, playerName }) => {
        if (!gameRooms[room]) {
            gameRooms[room] = { players: [], maxPlayers: 8 }; // Set max players for the room
        }
        const roomData = gameRooms[room];
        if (roomData.players.length < roomData.maxPlayers) {
            roomData.players.push({ id: socket.id, name: playerName });
            socket.join(room);
            io.to(room).emit('updatePlayers', roomData.players);
        } else {
            socket.emit('roomFull');
        }
    });

    socket.on('disconnect', () => {
        console.log('A player disconnected: ' + socket.id);
        for (const [room, data] of Object.entries(gameRooms)) {
            data.players = data.players.filter(player => player.id !== socket.id);
            io.to(room).emit('updatePlayers', data.players);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});