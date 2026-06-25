import express from "express";
import requireUser from "#middleware/requireUser";
import requireBody from "#middleware/requireBody";
import {
  createOrder,
  getOrdersByUser,
  getOrderById,
  addProductToOrder,
  getProductsByOrder,
} from "#db/queries/orders";
import { getProductById } from "#db/queries/products";

const router = express.Router();

// POST /orders
router.post("/", requireUser, requireBody(["date"]), async (req, res, next) => {
  try {
    const { date, note } = req.body;
    const order = await createOrder(date, note, req.user.id);
    res.status(201).send(order);
  } catch (err) {
    next(err);
  }
});

// GET /orders
router.get("/", requireUser, async (req, res, next) => {
  try {
    const orders = await getOrdersByUser(req.user.id);
    res.send(orders);
  } catch (err) {
    next(err);
  }
});

// GET /orders/:id
router.get("/:id", requireUser, async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) return res.status(404).send("Order not found");
    if (order.user_id !== req.user.id) return res.status(403).send("Forbidden");
    res.send(order);
  } catch (err) {
    next(err);
  }
});

// POST /orders/:id/products
router.post(
  "/:id/products",
  requireUser,
  requireBody(["productId", "quantity"]),
  async (req, res, next) => {
    try {
      const order = await getOrderById(req.params.id);
      if (!order) return res.status(404).send("Order not found");
      if (order.user_id !== req.user.id)
        return res.status(403).send("Forbidden");

      const { productId, quantity } = req.body;
      const product = await getProductById(productId);
      if (!product) return res.status(400).send("Product does not exist");

      const record = await addProductToOrder(
        req.params.id,
        productId,
        quantity,
      );
      res.status(201).send(record);
    } catch (err) {
      next(err);
    }
  },
);

// GET /orders/:id/products
router.get("/:id/products", requireUser, async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) return res.status(404).send("Order not found");
    if (order.user_id !== req.user.id) return res.status(403).send("Forbidden");

    const products = await getProductsByOrder(req.params.id);
    res.send(products);
  } catch (err) {
    next(err);
  }
});

export default router;
