import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "#db/client";
import requireBody from "../middleware/requireBody.js";

const router = express.Router();

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET;

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: "1h",
  });
}

router.post(
  "/register",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    const { username, password } = req.body;

    try {
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

      const result = await query(
        `INSERT INTO users (username, password)
       VALUES ($1, $2)
       RETURNING id, username`,
        [username, passwordHash],
      );

      const user = result.rows[0];
      return res.status(201).json({ token: signToken(user) });
    } catch (err) {
      if (err.code === "23505") {
        return res.status(409).send("username already exist");
      }
      next(err);
    }
  },
);

router.post(
  "/login",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    const { username, password } = req.body;

    try {
      const result = await query(
        "SELECT id, username, password FROM users WHERE username = $1",
        [username],
      );
      const user = result.rows[0];

      const valid = user && (await bcrypt.compare(password, user.password));
      if (!valid) {
        return res.status(401).send("Invalid credentials");
      }

      return res.json({ token: signToken(user) });
    } catch (err) {
      next(err);
    }
  },
);
export default router;
