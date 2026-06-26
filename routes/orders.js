import express from "express";
import {
  createOrder,
  getOrdersByUser,
  getOrderById,
  addProductToOrder,
  getProductsInOrder,
} from "../db/queries/orders.js";
import { getProductById } from "../db/queries/products";
import requireUser from "./middleware/requireUser";
import db from "#db/client";

const router = express.Router();

router.use(requireUser);

// Loads order in :id; 404 if missing, 403 if not owner. Attaches req.order.
async function loadOwnedOrder(req, res, next) {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) {
      return res.status(404).send("Order not found");
    }
    if (order.user_id !== req.user.id) {
      return res.status(403).send("Forbidden");
    }
    req.order = order;
    next();
  } catch (err) {
    next(err);
  }
}

// POST /orders
router.post("/", async (req, res, next) => {
  try {
    const { date, note } = req.body || {};
    if (!date) {
      return res.status(400).send("Date is required");
    }
    const order = await createOrder(date, note, req.user.id);
    res.status(201).send(order);
  } catch (err) {
    next(err);
  }
});

// GET /orders
router.get("/", async (req, res, next) => {
  try {
    const orders = await getOrdersByUser(req.user.id);
    res.send(orders);
  } catch (err) {
    next(err);
  }
});

// GET /orders/:id
router.get("/:id", loadOwnedOrder, (req, res) => {
  res.send(req.order);
});

// POST /orders/:id/products
router.post("/:id/products", loadOwnedOrder, async (req, res, next) => {
  try {
    const { productId, quantity } = req.body || {};
    if (productId === undefined || quantity === undefined) {
      return res.status(400).send("productId and quantity are required");
    }

    const product = await getProductById(productId);
    if (!product) {
      return res.status(400).send("Product does not exist");
    }

    const record = await addProductToOrder(req.order.id, productId, quantity);
    res.status(201).send(record);
  } catch (err) {
    next(err);
  }
});

// GET /orders/:id/products
router.get("/:id/products", loadOwnedOrder, async (req, res, next) => {
  try {
    const products = await getProductsInOrder(req.order.id);
    res.send(products);
  } catch (err) {
    next(err);
  }
});

export default router;
