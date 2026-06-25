import express from "express";
import bcrypt from "bcrypt";
import { createToken } from "#utils/jwt";
import requireBody from "#middleware/requireBody";
import { createUser, getUserByUsername } from "#db/queries/users";

const router = express.Router();

// POST /users/register
router.post(
  "/register",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    const { username, password } = req.body;

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await createUser(username, hashedPassword);
      const token = createToken({ id: user.id, username: user.username });
      res.status(201).send(token);
    } catch (err) {
      // Unique username violation
      if (err.code === "23505") {
        return res.status(400).send("Username already exists");
      }
      next(err);
    }
  },
);

// POST /users/login
router.post(
  "/login",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    const { username, password } = req.body;

    try {
      const user = await getUserByUsername(username);

      if (!user) return res.status(401).send("Invalid credentials");

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).send("Invalid credentials");

      const token = createToken({ id: user.id, username: user.username });
      res.send(token);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
