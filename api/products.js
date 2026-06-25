import express from "express";
import { getProducts, getProduct, getOrdersByUserForProduct } from "#db/queries/products";
import { requireUser } from "#middleware/auth";

const router = express.Router();

router.get("/", async (req, res) => {
  const products = await getProducts();
  res.send(products);
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;

  const product = await getProduct(id);
  if (!product) {
    return res.status(404).send("Product not found.");
  }

  res.send(product);
});

router.get("/:id/orders", requireUser, async (req, res) => {
  const { id } = req.params;

  const product = await getProduct(id);
  if (!product) {
    return res.status(404).send("Product not found.");
  }

  const orders = await getOrdersByUserForProduct(req.user.id, id);
  res.send(orders);
});

export default router;
