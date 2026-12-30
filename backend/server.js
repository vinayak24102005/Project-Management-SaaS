const dotenv = require("dotenv");
dotenv.config(); // load env first so every module below can read process.env

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const errorHandler = require("./middleware/errorMiddleware.js");
const connectDB = require("./config/db.js");

const app = express();

// Enable if deploying behind Render, Nginx, or another reverse proxy so req.ip is accurate
app.set("trust proxy", 1);

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per 15 minutes
  standardHeaders: true, // RateLimit-* headers
  legacyHeaders: false, // disable X-RateLimit-* headers
  skip: (req) => req.path === "/api/health",
  message: { message: "Too many requests, please try again later." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // tighter ceiling for auth/refresh endpoints
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many auth attempts, please try again later." },
});

app.use(globalLimiter);

// CLIENT_URL can hold one or more comma-separated origins (e.g. http://localhost:5173)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

connectDB();

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authLimiter, require("./routes/authRoute.js"));
app.use("/api/workspace", require("./routes/workspaceRoute.js"));
app.use("/api/project", require("./routes/projectRoute.js"));
app.use("/api/task", require("./routes/taskRoute.js"));
app.use("/api/collaboration", require("./routes/collabRoute.js"));

// Dashboard: GET /api/workspace/:workspaceId/dashboard (falls through from the workspace router)
app.use("/api", require("./routes/dashboardRoutes.js"));

app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));