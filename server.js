const express = require("express");
const http = require("http");
const session = require("express-session");
const sqlite3 = require("sqlite3").verbose();
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ================= DATABASE =================
const db = new sqlite3.Database("users.db");
db.run(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  password TEXT
)`);

// ================= MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const sessionMiddleware = session({
  secret: "chat-secret",
  resave: false,
  saveUninitialized: false
});

app.use(sessionMiddleware);
app.use(express.static("public"));

// ================= REGISTER =================
app.post("/register", (req, res) => {
  const { username, password } = req.body;

  db.run(
    "INSERT INTO users(username, password) VALUES (?,?)",
    [username, password],
    err => {
      if (err) return res.send("❌ Tài khoản đã tồn tại");
      res.send("✅ Đăng ký thành công <a href='/login.html'>Đăng nhập</a>");
    }
  );
});

// ================= LOGIN =================
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, row) => {
      if (row) {
        req.session.user = username;
        res.redirect("/chat.html");
      } else {
        res.send("❌ Sai tài khoản hoặc mật khẩu");
      }
      app.get("/me", (req, res) => {
  res.send(req.session.user || "");
});

    }
  );
});

// ================= PROTECT CHAT =================
app.get("/chat.html", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login.html");
  }
  res.sendFile(path.join(__dirname, "public/chat.html"));
});

// ================= SOCKET =================
io.use((socket, next) => {
  sessionMiddleware(socket.request, {}, next);
});

io.on("connection", socket => {
  const user = socket.request.session.user;
  if (!user) return;

  socket.on("chat", msg => {
    io.emit("chat", {
      user,
      msg
    });
  });
});

// ================= START =================
server.listen(3000, () => {
  console.log("✅ Server chạy: http://localhost:3000/login.html");
});
