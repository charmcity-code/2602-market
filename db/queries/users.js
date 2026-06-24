import db from "#db/client";

export async function createUser(username, hashedPassword) {
  const {
    rows: [user],
  } = await db.query(
    `INSERT INTO users (username, password)
     VALUES ($1, $2)
     RETURNING id, username;`,
    [username, hashedPassword],
  );
  return user;
}

export async function getUserByUsername(username) {
  const {
    rows: [user],
  } = await db.query(
    `SELECT id, username, password
     FROM users
     WHERE username = $1;`,
    [username],
  );
  return user;
}
