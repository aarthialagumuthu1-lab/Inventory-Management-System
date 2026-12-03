require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const productRoutes = require("./routes/productRoutes");
const rollRoutes = require("./routes/rollRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");

const app = express();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/motobond_inventory";
const PORT = Number(process.env.PORT) || 5000;

// Build allowed CORS origins from CORS_ORIGINS env var + local dev defaults
const defaultDevOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
const configuredOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set([...defaultDevOrigins, ...configuredOrigins]);

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (curl, Postman, cloud health probes) with no Origin header
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/$/, "");
    if (allowedOrigins.has("*") || allowedOrigins.has(normalizedOrigin)) {
      return callback(null, true);
    }

    // Allow Netlify preview/production domains when CORS_ORIGINS is not explicitly locked down
    if (configuredOrigins.length === 0 && normalizedOrigin.endsWith(".netlify.app")) {
      return callback(null, true);
    }

    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.json({
    service: "Motobond Industries Inventory Management API",
    status: "running",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/api/health", (req, res) => {
  const dbState = mongoose.connection.readyState;
  res.json({
    ok: true,
    service: "motobond-backend",
    dbState,
    dbConnected: dbState === 1,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/products", productRoutes);
app.use("/api/rolls", rollRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/enquiries", enquiryRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, _next) => {
  console.error("Unhandled server error:", err.message || err);
  const status = err.message && err.message.startsWith("CORS policy") ? 403 : err.status || 500;
  res.status(status).json({ message: err.message || "Internal server error" });
});

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Motobond Backend Server running on port ${PORT}`);
});
