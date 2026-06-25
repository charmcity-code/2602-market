import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createUser, getUserByUsername } from "#db/queries/users";

const router = express.Router();

router.post("/register", async (req, res) => {
  if (!req.body) return res.status(400).send("Request body required.");

  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send("Missing required fields: username, password");
  }

  const existingUser = await getUserByUsername(username);
  if (existingUser) {
    return res.status(400).send("Username already taken.");
  }

  const user = await createUser(username, password);

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
  res.status(201).send( token );
});

router.post("/login", async (req, res) => {
  if (!req.body) return res.status(400).send("Request body required.");

  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send("Missing required fields: username, password");
  }

  const user = await getUserByUsername(username);
  if (!user) {
    return res.status(401).send("Invalid credentials.");
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(401).send("Invalid credentials.");
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
  res.send( token );
});

export default router;
