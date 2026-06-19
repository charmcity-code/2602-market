-- TODO
DROP TABLE IF EXISTS orders_products;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

CREATE TABLE users(
    id serial PRIMARY KEY,
    username text UNIQUE NOT NULL,
    password text NOT NULL
);

CREATE TABLE orders(
    id serial PRIMARY KEY,
    date date NOT NULL,
    note text,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE products(
    id serial PRIMARY KEY REFERENCES orders_products(order_id) ON DELETE CASCADE,
    title text NOT NULL,
    description text NOT NULL,
    price decimal NOT NULL
);

CREATE TABLE orders_products(
    order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity integer NOT NULL,
    PRIMARY KEY(order_id, product_id)
);

