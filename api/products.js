import express from "express";
import requireUser from "#middleware/requireUser";
import {
  getAllProdcuts,
  getProductsById,
  getOrdersByUserAndProduct,
} from "#db/queries/products";

const router = express.Router();

// GET /products
router.get("/", async (req, res, next) => {
  try {
    const products = await getAllProdcuts();
    res.send(products);
  } catch (err) {
    next(err);
  }
});

// GET /products/:id
router.get("/:id", async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) return res.status(404).send("Product not found");
    res.send(product);
  } catch (err) {
    next(err);
  }
});

// GET /products/:id/orders
router.get("/:id/orders", requireUser, async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) return res.status(404).send("Product not found");

    const orders = await getOrdersByUserAndProduct(req.params.id, req.user.id);
    res.send(orders);
  } catch (err) {
    next(err);
  }
});

export default router;
