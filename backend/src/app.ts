import express from "express";
import healthRouter from "./routes/health";
import userRoutes from "./routes/userRoutes";

const app = express();

app.use(express.json());
app.use("/health", healthRouter);
app.use(userRoutes);

export default app;