import express from "express";
import db from "#db/client";
import requireUser from "../middleware/requireUser.js";
import requireBody from "../middleware/requireBody.js";

const router = express.Router();
router.use(requireUser);

async function findUserOrder(req, res) {
  const result = await query("SELECT * FROM orders WHERE id = $1", [
    req.params.id,
  ]);
  const order = result.rows[0];

  if (!order) {
    res.status(404).send("Order not found");
    return null;
  }
  if (order.user_id !== req.user.id) {
    res.status(403).send("This is not your order");
    return null;
  }
  return order;
}

router.post("/", requireBody(["date"]), async (req, res, next) => {
  const { date, note } = req.body;
  try {
    const result = await query(
      `INSERT INTO orders (date, note, user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [date, note ?? null, req.user.id],
    );
    res.status(201).send(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const result = await query(
      "SELECT * FROM orders WHERE user_id = $1 ORDER BY id",
      [req.user.id],
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const order = await findUserOrder(req, res);
    if (!order) return;
    res.json(order);
  } catch (err) {
    next(err);
  }
});

router.post("/:id/products", async (req, res, next) => {
  try {
    const order = await findUserOrder(req, res);
    if (!order) return;

    const { productId, quantity } = req.body ?? {};

    if (productId === undefined || quantity === undefined) {
      return res.status(400).send("productId and quantity are required");
    }

    const productResult = await query("SELECT id FROM products WHERE id = $1", [
      productId,
    ]);
    if (productResult.rows.length === 0) {
      return res
        .status(400)
        .send("productId does not reference an existing product");
    }

    const result = await query(
      `INSERT INTO orders_products (order_id, product_id, quantity)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [order.id, productId, quantity],
    );
    res.status(201).send(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.get("/:id/products", async (req, res, next) => {
  try {
    const order = await findUserOrder(req, res);
    if (!order) return;

    const result = await query(
      `SELECT p.*
       FROM products p
       JOIN orders_products op ON op.product_id = p.id
       WHERE op.order_id = $1
       ORDER BY p.id`,
      [order.id],
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});
export default router;
