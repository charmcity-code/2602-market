import db from "#db/client";

export async function createOrder(date, note, userId) {
  const sql = `
    INSERT INTO orders
      (date, note, user_id)
    VALUES
      ($1, $2, $3)
    RETURNING *
  `;

  const {
    rows: [order],
  } = await db.query(sql, [date, note, userId]);
  return order;
}

export async function getOrdersByUser(userId) {
  const sql = `
    SELECT *
    FROM orders
    WHERE user_id = $1
  `;

  const { rows: orders } = await db.query(sql, [userId]);
  return orders;
}

export async function getOrder(id) {
  const sql = `
    SELECT *
    FROM orders
    WHERE id = $1
  `;

  const {
    rows: [order],
  } = await db.query(sql, [id]);
  return order;
}

export async function createOrderProduct(orderId, productId, quantity) {
  const sql = `
    INSERT INTO orders_products
      (order_id, product_id, quantity)
    VALUES
      ($1, $2, $3)
    RETURNING *
  `;

  const {
    rows: [orderProduct],
  } = await db.query(sql, [orderId, productId, quantity]);
  return orderProduct;
}

export async function getProductsByOrder(orderId) {
  const sql = `
    SELECT products.*, orders_products.quantity
    FROM products
    JOIN orders_products ON products.id = orders_products.product_id
    WHERE orders_products.order_id = $1
  `;

  const { rows: products } = await db.query(sql, [orderId]);
  return products;
}
