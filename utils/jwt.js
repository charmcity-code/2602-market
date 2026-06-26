import jwt from "jsonwebtoken";
import { createToken } from "#utils/jwt";

const SECRET = process.env.JWT_SECRET || "test-secret";

/** Creates a token with the given payload */
export function createToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

/** Extracts the payload from a token */
export function verifyToken(token) {
  return jwt.verify(token, SECRET);
}
