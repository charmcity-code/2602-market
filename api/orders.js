import express from "express";
import requireBody from "#middleware/requireBody";
import {
  createOrder,
  getOrdersByUserId,
  getOrderById,
} from "#db/queries/orders";
import requireUser from "#middleware/requireUser";
import {
  addProductToOrder,
  getProductsByOrderId,
} from "#db/queries/orders_products";
import { getProductById } from "#db/queries/products";

const router = express.Router();

router.use(requireUser);

router.post("/", requireBody(["date"]), async (req, res, next) => {
  try {
    const { date, note } = req.body;

    const order = await createOrder(date, note, req.user.id);

    res.status(201).send(order);
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const orders = await getOrdersByUserId(req.user.id);
    res.send(orders);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).send("Order not found.");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("You do not own this order.");
    }

    res.send(order);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/:id/products",
  requireBody(["productId", "quantity"]),
  async (req, res, next) => {
    try {
      const order = await getOrderById(req.params.id);

      if (!order) {
        return res.status(404).send("Order not found.");
      }

      if (order.user_id !== req.user.id) {
        return res.status(403).send("You do not own this order.");
      }

      const { productId, quantity } = req.body;

      const product = await getProductById(productId);

      if (!product) {
        return res.status(400).send("Product does not exist.");
      }

      const orderProduct = await addProductToOrder(
        order.id,
        productId,
        quantity,
      );

      res.status(201).send(orderProduct);
    } catch (err) {
      next(err);
    }
  },
);

router.get("/:id/products", async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).send("Order not found.");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("You do not own this order.");
    }
    const products = await getProductsByOrderId(order.id);

    res.send(products);
  } catch (err) {
    next(err);
  }
});

export default router;
