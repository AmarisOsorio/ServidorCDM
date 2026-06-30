import { Router } from "express";
import { generateToken } from "../controllers/livekit.controller.js";

const router = Router();

// POST /api/livekit/token
// Genera un JWT para publisher (cámara) o subscriber (dashboard)
router.post("/token", generateToken);

export default router;