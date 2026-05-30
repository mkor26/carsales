const express = require('express');
const cors    = require('cors');
const pool    = require('./db');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// ════════════════════════════════════════
//  АВТОМОБИЛИ
// ════════════════════════════════════════

app.get('/api/cars', async (req, res) => {
  try {
    const { search, condition } = req.query;
    let query  = 'SELECT * FROM cars WHERE 1=1';
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (brand ILIKE $${params.length} OR model ILIKE $${params.length})`;
    }
    if (condition && condition !== 'All') {
      params.push(condition);
      query += ` AND condition = $${params.length}`;
    }
    query += ' ORDER BY id';

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cars', async (req, res) => {
  try {
    const { brand, model, year, power, transmission, condition, mileage, features, photo, price } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO cars (brand, model, year, power, transmission, condition, mileage, features, photo, price)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [brand, model, year, power, transmission, condition, mileage || 0, features, photo || null, price]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Обновить путь к фото
app.patch('/api/cars/:id/photo', async (req, res) => {
  try {
    const { photo } = req.body;
    const { rows } = await pool.query(
      'UPDATE cars SET photo = $1 WHERE id = $2 RETURNING *',
      [photo || null, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/cars/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM cars WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════
//  ПОКУПАТЕЛИ
// ════════════════════════════════════════

app.get('/api/buyers', async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM buyers WHERE 1=1';
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (full_name ILIKE $1 OR city ILIKE $1 OR preferred_brand ILIKE $1)`;
    }
    query += ' ORDER BY id';

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/buyers', async (req, res) => {
  try {
    const { full_name, phone, email, city, preferred_brand, preferred_model, preferred_year, preferred_condition, max_price } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO buyers (full_name, phone, email, city, preferred_brand, preferred_model, preferred_year, preferred_condition, max_price)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [full_name, phone, email, city, preferred_brand || '', preferred_model || '', preferred_year || null, preferred_condition || 'Any', max_price]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/buyers/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM buyers WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════
//  МАГАЗИНЫ
// ════════════════════════════════════════

app.get('/api/stores', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM stores ORDER BY id');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════
//  АНАЛИТИКА
// ════════════════════════════════════════

app.get('/api/queries/new-cars', async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM cars WHERE condition = 'New' ORDER BY price DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/queries/low-mileage', async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM cars WHERE condition = 'Used' AND mileage < 30000 ORDER BY mileage");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/queries/most-expensive', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM cars ORDER BY price DESC LIMIT 1');
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/queries/buyers-by-model', async (req, res) => {
  try {
    const { model } = req.query;
    const { rows } = await pool.query(
      'SELECT * FROM buyers WHERE LOWER(preferred_model) = LOWER($1) ORDER BY full_name',
      [model || '']
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/queries/budget-ratio', async (req, res) => {
  try {
    const carsRes   = await pool.query('SELECT COALESCE(SUM(price),0) AS total FROM cars');
    const buyersRes = await pool.query('SELECT COALESCE(SUM(max_price),0) AS total FROM buyers');
    res.json({
      total_car_value:    parseFloat(carsRes.rows[0].total),
      total_buyer_budget: parseFloat(buyersRes.rows[0].total),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════
//  ПОДБОР
// ════════════════════════════════════════

app.get('/api/match/cars-for-buyer/:buyerId', async (req, res) => {
  try {
    const buyerRes = await pool.query('SELECT * FROM buyers WHERE id = $1', [req.params.buyerId]);
    if (!buyerRes.rows.length) return res.status(404).json({ error: 'Buyer not found' });
    const b = buyerRes.rows[0];

    let query = 'SELECT * FROM cars WHERE price <= $1';
    const params = [b.max_price];

    if (b.preferred_brand) {
      params.push(b.preferred_brand);
      query += ` AND LOWER(brand) = LOWER($${params.length})`;
    }
    if (b.preferred_model) {
      params.push(b.preferred_model);
      query += ` AND LOWER(model) = LOWER($${params.length})`;
    }
    if (b.preferred_year) {
      params.push(b.preferred_year);
      query += ` AND year >= $${params.length}`;
    }
    if (b.preferred_condition && b.preferred_condition !== 'Any') {
      params.push(b.preferred_condition);
      query += ` AND condition = $${params.length}`;
    }
    query += ' ORDER BY price';

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/match/buyers-for-car', async (req, res) => {
  try {
    const { brand, model, condition, price } = req.query;
    let query = 'SELECT * FROM buyers WHERE max_price >= $1';
    const params = [parseFloat(price) || 0];

    if (brand) {
      params.push(brand);
      query += ` AND (preferred_brand = '' OR LOWER(preferred_brand) = LOWER($${params.length}))`;
    }
    if (model) {
      params.push(model);
      query += ` AND (preferred_model = '' OR LOWER(preferred_model) = LOWER($${params.length}))`;
    }
    if (condition) {
      params.push(condition);
      query += ` AND (preferred_condition = 'Any' OR preferred_condition = $${params.length})`;
    }
    query += ' ORDER BY full_name';

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});