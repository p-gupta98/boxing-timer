import express from "express";
import healthRouter from "./routes/health";
import userRoutes from "./routes/userRoutes";
import presetRoutes from './routes/presetRoutes';

const app = express();

app.use(express.json());
app.use("/health", healthRouter);
app.use(userRoutes);
app.use('/presets', presetRoutes);

export default app;