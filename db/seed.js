import db from "#db/client";
import bcrypt from "bcrypt";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  const users = [
    { username: "alice", password: "password1" },
    { username: "bob", password: "password2" },
    { username: "carol", password: "password3" },
  ];

  for (const user of users) {
    const hashed = await bcrypt.hash(user.password, 10);
    await db.query(`INSERT INTO users (username, password) VALUES ($1, $2);`, [
      user.username,
      hashed,
    ]);
  }

  // Products (12 distinct)
  await db.query(`
    INSERT INTO products (title, description, price) VALUES
      ('Wireless Mouse', 'Ergonomic wireless mouse with USB receiver', 24.99),
      ('Mechanical Keyboard', 'RGB mechanical keyboard with brown switches', 89.99),
      ('USB-C Hub', '7-in-1 USB-C hub with HDMI and ethernet', 39.99),
      ('Laptop Stand', 'Adjustable aluminum laptop stand', 32.50),
      ('Webcam 1080p', 'Full HD webcam with built-in microphone', 45.00),
      ('Noise-Cancelling Headphones', 'Over-ear Bluetooth headphones with ANC', 149.99),
      ('Desk Lamp', 'LED desk lamp with adjustable brightness', 27.99),
      ('External SSD 1TB', 'Portable 1TB USB 3.2 solid state drive', 109.99),
      ('Monitor 27in', '27-inch 1440p IPS monitor', 229.99),
      ('Phone Charger', '65W GaN fast charger', 29.99),
      ('Mouse Pad XL', 'Extended cloth mouse pad', 14.99),
      ('Cable Organizer', 'Magnetic desk cable management clips', 9.99);
  `);

  // Orders
  await db.query(`
    INSERT INTO orders (date, note, user_id) VALUES
      ('2026-01-15', 'First office setup order', 1),
      ('2026-02-03', 'Accessories restock', 1),
      ('2026-02-20', NULL, 2);
  `);

  // Order 1 (alice): 5 distinct products
  await db.query(`
    INSERT INTO orders_products (order_id, product_id, quantity) VALUES
      (1, 1, 1),
      (1, 2, 1),
      (1, 3, 2),
      (1, 4, 1),
      (1, 6, 1);
  `);

  // Order 2 (alice)
  await db.query(`
    INSERT INTO orders_products (order_id, product_id, quantity) VALUES
      (2, 7, 2),
      (2, 11, 1),
      (2, 12, 3);
  `);

  // Order 3 (bob)
  await db.query(`
    INSERT INTO orders_products (order_id, product_id, quantity) VALUES
      (3, 5, 1),
      (3, 9, 1),
      (3, 10, 2);
  `);
}
