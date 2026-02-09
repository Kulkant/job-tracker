import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import jobRoutes from "./routes/job.routes.js";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());

app.set("trust proxy", 1);

app.use(helmet()); //secure headers

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, //15 min
  max: 100, // 10 requests max per windowMS
  message: `Too many requests from this IP please try to request after 15mins`,
});

app.use(`/api`, limiter);

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/jobs", jobRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running at port: ${PORT}`);
});
