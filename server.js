import express from "express";
import crypto from "node:crypto";
import admin from "firebase-admin";

const app = express();
app.use(express.json({ limit: "20kb" }));

const {
  FIREBASE_SERVICE_ACCOUNT_JSON,
  OWNER_UID,
  BOOTSTRAP_SECRET,
  BOOTSTRAP_ENABLED = "false",
  PORT = 10000
} = process.env;

let initError = null;
try {
  if (!FIREBASE_SERVICE_ACCOUNT_JSON) throw new Error("Missing Firebase service account environment variable");
  const serviceAccount = JSON.parse(FIREBASE_SERVICE_ACCOUNT_JSON);
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
} catch (error) {
  initError = error;
}

app.get("/health", (_req, res) => {
  if (initError) return res.status(503).json({ ok: false, message: "Backend configuration incomplete" });
  res.json({ ok: true, service: "AIVORA owner bootstrap backend" });
});

app.post("/bootstrap-owner", async (req, res) => {
  // This endpoint is intended for one-time owner provisioning only.
  if (BOOTSTRAP_ENABLED !== "true") return res.status(404).json({ error: "Not found" });
  if (initError || !OWNER_UID || !BOOTSTRAP_SECRET) return res.status(503).json({ error: "Backend configuration incomplete" });

  const supplied = String(req.get("x-bootstrap-secret") || "");
  const expected = String(BOOTSTRAP_SECRET);
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // The UID is fixed in Render's private environment, never accepted from the request.
  try {
    const user = await admin.auth().getUser(OWNER_UID);
    await admin.auth().setCustomUserClaims(OWNER_UID, {
      ...(user.customClaims || {}),
      admin: true
    });
    res.json({
      ok: true,
      message: "Owner admin claim assigned. Disable the bootstrap endpoint now.",
      uid: OWNER_UID
    });
  } catch (error) {
    res.status(500).json({ error: "Could not assign owner permission. Check backend logs." });
  }
});

app.listen(PORT, () => {
  console.log(`AIVORA bootstrap backend listening on ${PORT}`);
});
