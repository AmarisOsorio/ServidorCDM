// ─────────────────────────────────────────────────────
// Servidor principal Express
// Variables de entorno requeridas:
//   PORT, MONGO_URI, LIVEKIT_API_KEY, LIVEKIT_API_SECRET
// ─────────────────────────────────────────────────────
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import livekitRoutes from "./routes/livekit.routes.js";

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware de seguridad ──────────────────────────
app.use(helmet());

// CORS: ajusta el origen para producción
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"],
  })
);

app.use(express.json());

// Rate limiting: máximo 30 solicitudes por minuto por IP
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: "Demasiadas solicitudes, intenta más tarde." },
});
app.use("/api", limiter);

// ── Rutas ────────────────────────────────────────────
app.use("/api/livekit", livekitRoutes);

// Health check (útil para Docker)
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// ── Conexión a MongoDB ───────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB conectado");
    app.listen(PORT, () => {
      console.log(`✅ Backend corriendo en puerto ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Error conectando a MongoDB:", err.message);
    process.exit(1);
  });

export default app;