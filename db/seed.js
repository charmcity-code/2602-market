import db from "#db/client";
import { createUser } from "#db/queries/users";
import { createOrder } from "#db/queries/orders";
import { createProduct } from "#db/queries/products";
import { addProductToOrder } from "#db/queries/orders_products";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // TODO
  const user = await createUser("username", "password");

  for (let i = 1; i <= 10; i++) {
    await createProduct("Product " + i, "Description " + i, i * 10);
  }

  const order = await createOrder("2026-07-14", "lorem ipsum note", user.id);

  for (let i = 1; i <= 5; i++) {
    await addProductToOrder(order.id, i, 1);
  }
}
