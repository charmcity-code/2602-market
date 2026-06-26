import express from "express";
import db from "#db/client";

export async function createOrder(date, note, userId) {
  const { rows } = await db.query(
    `INSERT INTO orders (date, note, user_id)
     VALUES ($1, $2, $3)
     RETURNING id, date, note, user_id`,
    [date, note ?? null, userId],
  );
  return rows[0];
}

export async function getOrdersByUser(userId) {
  const { rows } = await db.query(
    `SELECT id, date, note, user_id
     FROM orders
     WHERE user_id = $1
     ORDER BY id`,
    [userId],
  );
  return rows;
}

export async function getOrderById(id) {
  const { rows } = await db.query(
    `SELECT id, date, note, user_id FROM orders WHERE id = $1`,
    [id],
  );
  return rows[0];
}

export async function addProductToOrder(orderId, productId, quantity) {
  const { rows } = await db.query(
    `INSERT INTO orders_products (order_id, product_id, quantity)
     VALUES ($1, $2, $3)
     RETURNING order_id, product_id, quantity`,
    [orderId, productId, quantity],
  );
  return rows[0];
}

export async function getProductsInOrder(orderId) {
  const { rows } = await db.query(
    `SELECT p.id, p.title, p.description, p.price, op.quantity
     FROM products p
     JOIN orders_products op ON op.product_id = p.id
     WHERE op.order_id = $1
     ORDER BY p.id`,
    [orderId],
  );
  return rows;
}
