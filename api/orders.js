import express from "express";
import {
  createOrder,
  getOrdersByUser,
  getOrder,
  createOrderProduct,
  getProductsByOrder,
} from "#db/queries/orders";
import { getProduct } from "#db/queries/products";
import { requireUser } from "#middleware/auth";

const router = express.Router();

router.post("/", requireUser, async (req, res) => {
  if (!req.body) return res.status(400).send("Request body required.");

  const { date, note } = req.body;
  if (!date) {
    return res.status(400).send("Missing required field: date");
  }

  const order = await createOrder(date, note, req.user.id);
  res.status(201).send(order);
});

router.get("/", requireUser, async (req, res) => {
  const orders = await getOrdersByUser(req.user.id);
  res.send(orders);
});

router.get("/:id", requireUser, async (req, res) => {
  const { id } = req.params;

  const order = await getOrder(id);
  if (!order) {
    return res.status(404).send("Order not found.");
  }

  if (order.user_id !== req.user.id) {
    return res.status(403).send("Forbidden.");
  }

  res.send(order);
});

router.post("/:id/products", requireUser, async (req, res) => {
  const { id } = req.params;

  const order = await getOrder(id);
  if (!order) {
    return res.status(404).send("Order not found.");
  }

  if (order.user_id !== req.user.id) {
    return res.status(403).send("Forbidden.");
  }

  if (!req.body) return res.status(400).send("Request body required.");

  const { productId, quantity } = req.body;
  if (!productId || !quantity) {
    return res.status(400).send("Missing required fields: productId, quantity");
  }

  const product = await getProduct(productId);
  if (!product) {
    return res.status(400).send("Product does not exist.");
  }

  const orderProduct = await createOrderProduct(id, productId, quantity);
  res.status(201).send(orderProduct);
});

router.get("/:id/products", requireUser, async (req, res) => {
  const { id } = req.params;

  const order = await getOrder(id);
  if (!order) {
    return res.status(404).send("Order not found.");
  }

  if (order.user_id !== req.user.id) {
    return res.status(403).send("Forbidden.");
  }

  const products = await getProductsByOrder(id);
  res.send(products);
});

export default router;
