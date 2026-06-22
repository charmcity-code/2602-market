import express from "express";
import db from "#db/client";
import requireUser from "#middleware/requireUser";

const router = express.Router();

// GET /products
router.get("/", async (req, res) => {
  const { rows: products } = await db.query("SELECT * FROM products");
  res.send(products);
});

// GET /products/:id
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  const {
    rows: [product],
  } = await db.query("SELECT * FROM products WHERE id = $1", [id]);

  if (!product) return res.status(404).send("Product not found");

  res.send(product);
});

// GET /products/:id/orders
router.get("/:id/orders", requireUser, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // 404 if product does not exist
  const {
    rows: [product],
  } = await db.query("SELECT * FROM products WHERE id =$1", [id]);

  if (!product) return res.status(404).send("Product not found");

  // Get all orders by this user that include this product
  const { rows: orders } = await db.query(
    `
        SELECT o.*
        FROM orders o
        JOIN orders_products op
        ON o.id = op.order_id
        WHERE op.product_id = $1
        AND o.user_id = $2
    `,
    [id, userId],
  );

  res.send(orders);
});

export default router;
