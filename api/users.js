import express from "express";
import db from "#db/client";
import { createToken } from "#utils/jwt";
import requireBody from "#middleware/requireBody";

const router = express.Router();

// POST /users/register
router.post(
  "/register",
  requireBody(["username", "password"]),
  async (req, res) => {
    const { username, password } = req.body;

    try {
      // Create user
      const {
        rows: [user],
      } = await db.query(
        `
        INSERT INTO users (username, password)
        VALUES ($1, crypt($2, gen_salt('bf')))
        RETURNING id, username;
      `,
        [username, password],
      );

      const token = createToken({ id: user.id, username: user.username });
      res.status(201).send(token);
    } catch (err) {
      // Unique username violation
      if (err.code === "23505") {
        return res.status(400).send("Username already exists");
      }
      throw err;
    }
  },
);

// POST /users/login
router.post(
  "/login",
  requireBody(["username", "password"]),
  async (req, res) => {
    const { username, password } = req.body;

    const {
      rows: [user],
    } = await db.query(
      `
      SELECT id, username
      FROM users
      WHERE username = $1
        AND password = crypt($2, password);
    `,
      [username, password],
    );

    if (!user) return res.status(401).send("Invalid credentials");

    const token = createToken({ id: user.id, username: user.username });
    res.send(token);
  },
);

export default router;
