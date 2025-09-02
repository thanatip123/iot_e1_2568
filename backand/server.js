const express = require("express");
const mysql = require("mysql2/promise");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const mqtt = require("mqtt");

// ====== CONFIG ======
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = 7000;
const JWT_SECRET = "123456"; // ควรเก็บใน ENV

// ====== MIDDLEWARE ======
app.use(cors());
app.use(express.json());

// ====== DB POOL ======
const db = mysql.createPool({
  host: "127.0.0.1",
  user: "root",
  password: "123456",
  database: "iot",
});

// ====== AUTH MIDDLEWARE ======
function verifyToken(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Unauthorized" });
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// ====== MQTT SETUP ======
const mqttClient = mqtt.connect("mqtt://broker.hivemq.com:1883");
let lightState = "OFF"; // ON / OFF

mqttClient.on("connect", () => {
  console.log("✅ Connected to MQTT broker");
  mqttClient.subscribe("thanatip/sw1"); // สถานะไฟ
  mqttClient.subscribe("thanatip/temp"); // อุณหภูมิ
  mqttClient.subscribe("thanatip/hum"); // ความชื้น
});

mqttClient.on("message", (topic, message) => {
  const msg = message.toString();
  if (topic === "thanatip/sw1") {
    lightState = msg === "1" ? "ON" : "OFF";
    io.emit("lightStatus", lightState);
  } else if (topic === "thanatip/temp") {
    io.emit("อุณหภูมิ", parseFloat(msg));
  } else if (topic === "thanatip/hum") {
    io.emit("ความชื้น", parseFloat(msg));
  }
});

// ====== SOCKET.IO ======
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // ส่งค่าเริ่มต้นให้ client
  socket.emit("lightStatus", lightState);
  socket.emit("อุณหภูมิ", 0);
  socket.emit("ความชื้น", 0);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// ====== ROUTES ======

// เปิด/ปิดไฟ (ต้องมี JWT)
app.post("/light", verifyToken, (req, res) => {
  const { state } = req.body;
  const msg = state === 1 ? "1" : "0";

  // ส่ง MQTT ไป ESP32
  mqttClient.publish("thanatip/sw1", msg);
  console.log("Published MQTT ->", msg);

  // อัปเดต server และ broadcast
  lightState = state === 1 ? "ON" : "OFF";
  io.emit("lightStatus", lightState);

  res.json({ status: "ok", lightState });
});

// สถานะไฟ
app.get("/light", (req, res) => {
  res.json({ lightState });
});

// ====== USER MANAGEMENT ======

// เพิ่มผู้ใช้
app.post("/add-user", async (req, res) => {
  try {
    let { email, password, status, dep } = req.body;
    if (!email || !password) return res.status(400).json({ message: "กรุณากรอก email และ password" });

    status = status ? status.substring(0, 20) : null;
    dep = dep ? dep.substring(0, 50) : null;

    const [result] = await db.query(
      "INSERT INTO users (email, password, status, dep) VALUES (?, ?, ?, ?)",
      [email, password, status, dep]
    );

    res.json({ message: "เพิ่มผู้ใช้เรียบร้อย", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// แก้ไขผู้ใช้
app.put("/edit-user/:id", async (req, res) => {
  try {
    const { email, password, status, dep } = req.body;
    if (!email) return res.status(400).json({ message: "กรุณากรอก email" });

    const params = [email, status || "", dep || ""];
    let query = "UPDATE users SET email = ?, status = ?, dep = ?";
    if (password) {
      query += ", password = ?";
      params.push(password);
    }
    query += " WHERE id = ?";
    params.push(req.params.id);

    const [result] = await db.query(query, params);
    if (result.affectedRows === 0) return res.status(404).json({ message: "ไม่พบผู้ใช้ที่ต้องการแก้ไข" });

    res.json({ message: "แก้ไขผู้ใช้สำเร็จ", user: { id: parseInt(req.params.id), email, status: status || "", dep: dep || "" } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// ลบผู้ใช้
app.delete("/delete-user/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "ไม่พบผู้ใช้ที่ต้องการลบ" });

    res.json({ message: "ลบข้อมูลผู้ใช้สำเร็จ" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// ดึงผู้ใช้ทั้งหมด
app.get("/users", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM users");
    res.json({ rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// เข้าสู่ระบบ
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (!rows.length) return res.status(401).json({ message: "ไม่พบผู้ใช้" });

    const user = rows[0];
    if (password !== user.password) return res.status(401).json({ message: "รหัสผ่านไม่ถูกต้อง" });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ status: "ok", user, token, message: "เข้าสู่ระบบสำเร็จ" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// ====== START SERVER ======
server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
