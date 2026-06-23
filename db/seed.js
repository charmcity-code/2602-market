import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // TODO
  `INSERT INTO users (username, password) 
VALUES
    ('james', 'hashed_password_alice'),
    ('sam',   'hashed_password_bob');

INSERT INTO products (title, description, price)
 VALUES
    ('Coffee Mug',        'Ceramic 350ml mug',                4.99),
    ('Notebook',          'A5 dotted 120gsm notebook',        8.50),
    ('Ballpoint Pen',     'Black ink, medium tip',            1.25),
    ('Desk Lamp',         'LED dimmable desk lamp',          29.99),
    ('Water Bottle',      'Insulated 750ml stainless steel', 18.00),
    ('Wireless Mouse',    'Ergonomic 2.4GHz mouse',          22.49),
    ('USB-C Cable',       '1m braided charging cable',        7.99),
    ('Sticky Notes',      'Pack of 400 assorted colors',      3.75),
    ('Headphones',        'Over-ear wired headphones',       45.00),
    ('Phone Stand',       'Adjustable aluminum stand',       12.30),
    ('Backpack',          '20L water-resistant daypack',     39.95),
    ('Travel Mug',        'Leak-proof 450ml travel mug',     14.20);

-- james (user id 1) places two orders.
INSERT INTO orders (date, note, user_id) 
VALUES
    ('2026-06-01', 'Office supplies restock', 1),
    ('2026-06-15', 'Personal order',          1);


INSERT INTO 
orders_products (order_id, product_id, quantity)
VALUES
    (1, 1, 2),
    (1, 2, 3),
    (1, 3, 10),
    (1, 7, 1),
    (1, 8, 4);


INSERT INTO orders_products (order_id, product_id, quantity) 
VALUES
    (2, 4, 1),
    (2, 9, 1),
    (2, 11, 1)`;
}
