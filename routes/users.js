import express from "express";
import bcrypt from "bcrypt";
import { createUser, getUserByUsername } from "../db/queries/users";
import { createToken } from "#utils/jwt";
import db from "#db/client";

const router = express.Router();

const SALT_ROUNDS = 10;

// POST /users/register
router.post("/register", async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).send("Username and password are required");
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await createUser(username, hashed);

    const token = createToken({ id: user.id, username: user.username });
    res.status(201).send(token);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).send("Username already taken");
    }
    next(err);
  }
});

// POST /users/login
router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).send("Username and password are required");
    }

    const user = await getUserByUsername(username);
    if (!user) {
      return res.status(401).send("Invalid credentials");
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).send("Invalid credentials");
    }

    const token = createToken({ id: user.id, username: user.username });
    res.send(token);
  } catch (err) {
    next(err);
  }
});

export default router;
