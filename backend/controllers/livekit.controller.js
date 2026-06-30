// ─────────────────────────────────────────────────────
// Controlador de tokens LiveKit
// Genera JWTs firmados con permisos diferenciados:
//   - "publisher": solo para cámaras (solo puede publicar)
//   - "subscriber": solo para el dashboard (solo puede suscribirse)
//
// Variables de entorno requeridas:
//   LIVEKIT_API_KEY, LIVEKIT_API_SECRET
// ─────────────────────────────────────────────────────
import { AccessToken } from "livekit-server-sdk";

const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;

// Valida que las credenciales existan al iniciar
if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
  throw new Error(
    "LIVEKIT_API_KEY y LIVEKIT_API_SECRET son requeridas en el .env"
  );
}

/**
 * POST /api/livekit/token
 * Body esperado:
 *   { roomName: string, participantId: string, role: "publisher" | "subscriber" }
 *
 * Responde con:
 *   { token: string, livekitUrl: string }
 */
export const generateToken = async (req, res) => {
  try {
    const { roomName, participantId, role } = req.body;

    // Validaciones básicas
    if (!roomName || !participantId || !role) {
      return res.status(400).json({
        error: "roomName, participantId y role son obligatorios.",
      });
    }

    if (!["publisher", "subscriber"].includes(role)) {
      return res.status(400).json({
        error: 'El rol debe ser "publisher" o "subscriber".',
      });
    }

    // Crea el token con expiración de 6 horas
    const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: participantId,
      ttl: "6h",
    });

    if (role === "publisher") {
      // Cámara: puede publicar, no puede suscribirse a otros streams
      token.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: false,     // No necesita ver otros streams
        canPublishData: false,
      });
    } else {
      // Dashboard: solo puede ver streams, no puede publicar
      token.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: false,       // No puede transmitir video
        canSubscribe: true,      // Solo suscribirse a streams
        canPublishData: false,
      });
    }

    const jwt = await token.toJwt();

    console.log(
      `✅ Token generado | sala: ${roomName} | participante: ${participantId} | rol: ${role}`
    );

    res.json({
      token: jwt,
      livekitUrl: `wss://${process.env.LIVEKIT_HOST || "localhost:7880"}`,
    });
  } catch (err) {
    console.error("❌ Error generando token:", err.message);
    res.status(500).json({ error: "Error interno al generar el token." });
  }
};