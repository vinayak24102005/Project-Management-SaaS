const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const {protect} = require("./middleware/authMiddleware.js");
const errorHandler = require("./middleware/errorMiddleware.js");
const { AuthWorkspace, protectWorkspace } = require("./middleware/workspaceMiddleware.js");
dotenv.config();

const connectDB = require("./config/db.js");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/auth", require("./routes/authRoute.js"));
app.use("/api/workspace", require("./routes/workspaceRoute.js"));
app.use("/api/project", require("./routes/projectRoute.js"));

app.get("/api/protected", protect, (req, res) => {
    res.json({ message: "This is a protected route" });
});

app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));