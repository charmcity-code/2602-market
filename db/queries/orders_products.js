import db from "#db/client";

export async function getProductsByOrderId(id) {
  const sql = `
    SELECT products.*, orders_products.quantity
    FROM orders_products
    JOIN products ON orders_products.product_id = products.id
    WHERE orders_products.order_id = $1
    `;

  const { rows: products } = await db.query(sql, [id]);

  return products;
}

export async function addProductToOrder(title, description, price) {
  const sql = `
    INSERT INTO orders_products
    (order_id, product_id, quantity)
    VALUES ($1, $2, $3)
    RETURNING *
    `;

  const {
    rows: [orderProduct],
  } = await db.query(sql, [title, description, price]);

  return orderProduct;
}
