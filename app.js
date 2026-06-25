import express from "express";
const app = express();

import usersRouter from "#api/users";
import productsRouter from "#api/products";
import ordersRouter from "#api/orders";

app.use(express.json());

app.use("/users", usersRouter);
app.use("/products", productsRouter);
app.use("/orders", ordersRouter);

export default app;