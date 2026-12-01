require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true,
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ message: "Flower Shop API is running!", status: "ok" });
});

app.use("/api/users", require("./router/userRoutes"));
app.use("/api/products", require("./router/productRoutes"));
app.use("/api/categories", require("./router/categoryRoutes"));
app.use("/api/cart", require("./router/cartRoutes"));
app.use("/api/orders", require("./router/orderRoutes"));
app.use("/api/reviews", require("./router/reviewRoutes"));
app.use("/api/payments", require("./router/paymentRoutes"));

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error." });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Flower Shop API running on port ${PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
