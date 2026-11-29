const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { Pool } = require('pg');
const { randomUUID } = require('node:crypto');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '100kb' }));

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'shopsphere-api', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
});

app.get('/api/products', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').slice(0, 80);
    const category = String(req.query.category || '').slice(0, 80);
    const result = await pool.query(
      `SELECT id, name, category, description, price, image_url, stock
       FROM products
       WHERE ($1 = '' OR name ILIKE '%' || $1 || '%' OR description ILIKE '%' || $1 || '%')
         AND ($2 = '' OR category = $2)
       ORDER BY id`,
      [search, category]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

app.post('/api/orders', async (req, res, next) => {
  const { customerName, customerEmail, items } = req.body || {};
  if (!customerName || !customerEmail || !Array.isArray(items) || items.length < 1 || items.length > 30) {
    return res.status(400).json({ error: 'Valid customer details and 1–30 order items are required.' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let total = 0;
    const verifiedItems = [];
    for (const item of items) {
      const id = Number(item.productId);
      const quantity = Number(item.quantity);
      if (!Number.isInteger(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw Object.assign(new Error('Invalid product or quantity.'), { status: 400 });
      }
      const found = await client.query('SELECT id, name, price, stock FROM products WHERE id=$1 FOR UPDATE', [id]);
      if (!found.rowCount || found.rows[0].stock < quantity) {
        throw Object.assign(new Error('Product unavailable or insufficient stock.'), { status: 409 });
      }
      const p = found.rows[0];
      await client.query('UPDATE products SET stock=stock-$1 WHERE id=$2', [quantity, id]);
      total += Number(p.price) * quantity;
      verifiedItems.push({ productId: id, name: p.name, unitPrice: Number(p.price), quantity });
    }
    const orderId = randomUUID();
    await client.query(
      'INSERT INTO orders(id, customer_name, customer_email, items, total) VALUES($1,$2,$3,$4,$5)',
      [orderId, String(customerName).slice(0,120), String(customerEmail).slice(0,180), JSON.stringify(verifiedItems), total]
    );
    await client.query('COMMIT');
    res.status(201).json({ orderId, status: 'PLACED', total: total.toFixed(2), message: 'Demo order placed. No payment was processed.' });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally { client.release(); }
});

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`ShopSphere API listening on ${port}`));
