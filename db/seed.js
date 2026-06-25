import db from "#db/client";
import { createUser } from "#db/queries/users";
import { createProduct } from "#db/queries/products";
import { createOrder, createOrderProduct } from "#db/queries/orders";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // Create a user
  const user = await createUser("yellow", "doggosrule123");

  // Create at least 10 products
  const products = [];
  const productData = [
    ["Wireless Mouse", "Ergonomic wireless mouse with USB receiver", 19.99],
    ["Mechanical Keyboard", "RGB backlit mechanical keyboard", 89.99],
    ["USB-C Hub", "7-in-1 USB-C hub with HDMI", 34.5],
    ["Laptop Stand", "Adjustable aluminum laptop stand", 29.99],
    ["Webcam", "1080p HD webcam with autofocus", 45.0],
    ["Desk Lamp", "LED desk lamp with adjustable brightness", 24.99],
    ["Noise Cancelling Headphones", "Over-ear wireless headphones", 129.99],
    ["Monitor Arm", "Single monitor mount with gas spring", 39.99],
    ["External SSD", "1TB portable solid state drive", 99.99],
    ["Phone Charger", "Fast-charging USB-C wall adapter", 14.99],
    ["Bluetooth Speaker", "Portable speaker with 12-hour battery", 49.99],
    ["Graphic Tablet", "Drawing tablet with stylus pen", 69.99],
  ];

  for (const [title, description, price] of productData) {
    const product = await createProduct(title, description, price);
    products.push(product);
  }

  // Create an order for the user
  const order = await createOrder("2024-01-15", "First order", user.id);

  // Add at least 5 distinct products to that order
  const productsInOrder = products.slice(0, 6);
  for (const product of productsInOrder) {
    await createOrderProduct(order.id, product.id, Math.floor(Math.random() * 3) + 1);
  }
}
