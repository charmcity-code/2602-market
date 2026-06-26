import express from "express";
import db from "#db/client";

export async function getAllProducts() {
  const { rows } = await db.query(
    `SELECT id, title, description, price FROM products ORDER BY id`,
  );
  return rows;
}

export async function getProductById(id) {
  const { rows } = await db.query(
    `SELECT id, title, description, price FROM products WHERE id = $1`,
    [id],
  );
  return rows[0];
}

// Orders made by a specific user that include a specific product.
export async function getUserOrdersForProduct(productId, userId) {
  const { rows } = await db.query(
    `SELECT DISTINCT o.id, o.date, o.note, o.user_id
     FROM orders o
     JOIN orders_products op ON op.order_id = o.id
     WHERE op.product_id = $1
       AND o.user_id = $2
     ORDER BY o.id`,
    [productId, userId],
  );
  return rows;
}
