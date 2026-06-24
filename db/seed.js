import db from "#db/client";
import bcrypt from "bcrypt";
import fs from "fs";
import path from "path";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // Load and run schema.sql
  const schemaPath = path.join(process.cwd(), "db", "schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf8");
  await db.query(schema);

  // --- USERS ---
  const hashedPassword = await bcrypt.hash("password123", 10);

  const {
    rows: [user],
  } = await db.query(
    `
      INSERT INTO users (username, password)
      VALUES ($1, $2)
      RETURNING *;
    `,
    ["seeduser", hashedPassword],
  );

  // --- PRODUCTS (10 products) ---
  const productInserts = [];
  for (let i = 1; i <= 10; i++) {
    productInserts.push(
      db.query(
        `
          INSERT INTO products (title, description, price)
          VALUES ($1, $2, $3)
          RETURNING *;
        `,
        [`Product ${i}`, `Description for product ${i}`, (i * 10).toFixed(2)],
      ),
    );
  }

  const productResults = await Promise.all(productInserts);
  const products = productResults.map((r) => r.rows[0]);

  // --- ORDERS (1 order) ---
  const {
    rows: [order],
  } = await db.query(
    `
      INSERT INTO orders (date, note, user_id)
      VALUES ($1, $2, $3)
      RETURNING *;
    `,
    ["2024-01-01", "Initial seeded order", user.id],
  );

  // --- ORDERS_PRODUCTS (5 items) ---
  for (let i = 0; i < 5; i++) {
    await db.query(
      `
        INSERT INTO orders_products (order_id, product_id, quantity)
        VALUES ($1, $2, $3);
      `,
      [order.id, products[i].id, i + 1],
    );
  }
}
