import express from "express";
import db from "#db/client";
import requireUser from "#middleware/requireUser";
import requireBody from "#middleware/requireBody";

const router = express.Router();

// POST /orders  (🔒 protected)
router.post("/", requireUser, requireBody(["date"]), async (req, res) => {
  const { date, note } = req.body;
  const userId = req.user.id;

  const {
    rows: [order],
  } = await db.query(
    `
      INSERT INTO orders (date, note, user_id)
      VALUES ($1, $2, $3)
      RETURNING *;
    `,
    [date, note || null, userId],
  );

  res.status(201).send(order);
});

// GET /orders  (🔒 protected)
router.get("/", requireUser, async (req, res) => {
  const userId = req.user.id;

  const { rows: orders } = await db.query(
    `
      SELECT * FROM orders
      WHERE user_id = $1;
    `,
    [userId],
  );

  res.send(orders);
});

// GET /orders/:id  (🔒 protected)
router.get("/:id", requireUser, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const {
    rows: [order],
  } = await db.query("SELECT * FROM orders WHERE id = $1", [id]);

  if (!order) return res.status(404).send("Order not found");
  if (order.user_id !== userId) return res.status(403).send("Forbidden");

  res.send(order);
});

// POST /orders/:id/products  (🔒 protected)
router.post(
  "/:id/products",
  requireUser,
  requireBody(["productId", "quantity"]),
  async (req, res) => {
    const { id } = req.params;
    const { productId, quantity } = req.body;
    const userId = req.user.id;

    // Check order exists
    const {
      rows: [order],
    } = await db.query("SELECT * FROM orders WHERE id = $1", [id]);

    if (!order) return res.status(404).send("Order not found");
    if (order.user_id !== userId) return res.status(403).send("Forbidden");

    // Check product exists
    const {
      rows: [product],
    } = await db.query("SELECT * FROM products WHERE id = $1", [productId]);

    if (!product) return res.status(400).send("Product does not exist");

    // Insert into orders_products
    const {
      rows: [record],
    } = await db.query(
      `
      INSERT INTO orders_products (order_id, product_id, quantity)
      VALUES ($1, $2, $3)
      RETURNING *;
    `,
      [id, productId, quantity],
    );

    res.status(201).send(record);
  },
);

// GET /orders/:id/products  (🔒 protected)
router.get("/:id/products", requireUser, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Check order exists
  const {
    rows: [order],
  } = await db.query("SELECT * FROM orders WHERE id = $1", [id]);

  if (!order) return res.status(404).send("Order not found");
  if (order.user_id !== userId) return res.status(403).send("Forbidden");

  // Get products in the order
  const { rows: products } = await db.query(
    `
      SELECT p.*
      FROM products p
      JOIN orders_products op
        ON p.id = op.product_id
      WHERE op.order_id = $1;
    `,
    [id],
  );

  res.send(products);
});

export default router;
