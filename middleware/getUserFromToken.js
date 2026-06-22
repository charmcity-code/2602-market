import db from "#db/client";
import { verifyToken } from "#utils/jwt";

/** Attaches req.user if a valid token is provided */
export default async function getUserFromToken(req, res, next) {
  const authorization = req.get("authorization");

  if (!authorization || !authorization.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }

  const token = authorization.split(" ")[1];

  try {
    const { id } = verifyToken(token);

    const {
      rows: [user],
    } = await db.query("SELECT id, username FROM users WHERE id = $1", [id]);

    req.user = user || null;
  } catch (err) {
    console.error("Token verification failed:", err);
    req.user = null; // DO NOT send 401 here
  }

  next();
}
