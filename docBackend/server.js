require('dotenv').config();
const express = require('express');
const expressSession = require('express-session');
const fs = require("fs");
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectdb = require("./config/mongoDB");
const authRoutes = require("./routes/adminRoutes");
const documentRoutes = require("./routes/documentRoutes");
const assignRoutes = require("./routes/assignmentRoute");
const createDefaultAdmin = require("./utils/createAdmin");
const isAuth = require("./middleware/isauthentication");
const loginRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

const port = process.env.PORT || 5000;
const app = express();

const uploadDir = "./uploads";

connectdb().then(() => {
  createDefaultAdmin();
});


// 1️⃣ CORS first
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

// 2️⃣ parsers
app.use(express.json());
app.use(cookieParser());

// 3️⃣ session
app.use(expressSession({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie:{
    httpOnly:true,
    maxAge: 1000 * 60 * 60 * 24
  }
}));

// static files
app.use("/uploads", express.static("uploads"));

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
  console.log("Created uploads folder");
}

// routes
app.use("/api/auth", loginRoutes);

app.get("/auth-check", (req, res) => {

  if (req.session.user) {
    return res.status(200).json({
      auth: true,
      user: req.session.user
    });
  }

  res.status(401).json({ auth: false });
});

app.use("/api/admin",isAuth,adminRoutes);
app.use("/api/document",isAuth, documentRoutes);
app.use("/api/assignments", isAuth, assignRoutes);

app.listen(port,()=>{
  console.log("Server started at", port);
});