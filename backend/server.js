const dotenv = require("dotenv");
dotenv.config(); // load env first so every module below can read process.env

const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorMiddleware.js");
const connectDB = require("./config/db.js");

const cookieParser = require("cookie-parser");

const app = express();

// CLIENT_URL can hold one or more comma-separated origins (e.g. http://localhost:5173)
const corsOptions = process.env.CLIENT_URL
    ? { origin: process.env.CLIENT_URL.split(",").map((s) => s.trim()), credentials: true }
    : {};
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

connectDB();

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", require("./routes/authRoute.js"));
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
