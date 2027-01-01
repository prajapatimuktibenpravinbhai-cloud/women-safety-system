
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const cookieParser = require("cookie-parser");

const db = require("./config/db");
const userRoutes = require("./routes/userRoutes");

const app = express();

// Middleware
app.use(cookieParser());
app.use(cors());
app.use(express.json({ limit: "10mb"  }));

// Static Folders
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));

// Home Route
app.get("/", (req, res) => {
    res.send("SheSafe Backend is Running!");
});

// User Routes
app.use("/api/users", userRoutes);

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server Started on Port ${PORT}`);
});
