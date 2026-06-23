import express from "express";
import db from "#db/client";
import requireUser from "../middleware/requireUser.js";


const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const result = await query("SELECT * FROM products ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const result = await query("SELECT * FROM products WHERE id = $1", [
      req.params.id,
    ]);
    const product = result.rows[0];

    if (!product) {
      return res.status(404).send("product not found");
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.get("/:id/orders", requireUser, async (req, res, next) => {
  try {
    const productResult = await query("SELECT id FROM products WHERE id = $1", [
      req.params.id,
    ]);
    if (productResult.rows.length === 0) {
      return res.status(404).send("product not found");
    }

    const ordersResult = await query(
      `SELECT DISTINCT o.*
       FROM orders o
       JOIN orders_products op ON op.order_id = o.id
       WHERE op.product_id = $1
         AND o.user_id = $2
       ORDER BY o.id`,
      [req.params.id, req.user.id],
    );

    res.json(ordersResult.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
