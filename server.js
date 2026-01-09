const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

// Dùng thư mục public
app.use(express.static("public"));

// Socket
io.on("connection", (socket) => {
    console.log("Có người kết nối");

    socket.on("chat message", (msg) => {
        socket.broadcast.emit("chat message", msg);
    });
});

// Chạy server
http.listen(3000, () => {
    console.log("Server chat đang chạy tại http://localhost:3000");
});
