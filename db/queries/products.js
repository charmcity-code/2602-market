import db from "#db/client";

export async function getAllProdcuts() {
  const { rows } = await db.query(`SELECT * FROM products;`);
  return rows;
}

export async function getProductsById(id) {
  const {
    rows: [product],
  } = await db.query(`SELECT * FROM products WHERE id = $1;`, [id]);
  return product;
}

export async function getOrdersByUserAndProduct(productId, userId) {
  const { rows } = await db.query(
    `SELECT o.*
        FROM orders o
        JOIN orders_products op ON o.id = op.order_id
        WHERE op.product_id = $1
        AND o.user_id = $2;`,
    [productId, userId],
  );
  return rows;
}
