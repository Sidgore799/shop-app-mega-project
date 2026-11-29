CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(180) NOT NULL,
  items JSONB NOT NULL,
  total NUMERIC(10,2) NOT NULL CHECK (total >= 0),
  status VARCHAR(30) NOT NULL DEFAULT 'PLACED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO products (name, category, description, price, image_url, stock)
SELECT * FROM (VALUES
 ('Studio Wireless Headphones','Electronics','Over-ear wireless headphones for everyday listening.',3499.00,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',25),
 ('Minimal Everyday Backpack','Accessories','Water-resistant backpack with a clean silhouette.',2199.00,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',18),
 ('Smart Fitness Watch','Electronics','Activity tracking, notifications and long battery life.',4999.00,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',12),
 ('Classic Running Shoes','Fashion','Lightweight everyday running shoes.',2899.00,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',30)
) AS v(name,category,description,price,image_url,stock)
WHERE NOT EXISTS (SELECT 1 FROM products);
