import db from "#db/client";
/** Requires a logged-in user */
export default async function requireUser(req, res, next) {
  if (!req.user) return res.status(401).send("Unauthorized");
  next();
}
