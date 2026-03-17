const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'analytics.db');

app.use(cors());
app.use(express.json());

// ─── Middleware: open DB per request ───
function getDb() {
  return new Database(DB_PATH, { readonly: true });
}

// ─── GET /api/transactions ───
// Supports optional query params: ?page=1&limit=50&status=completed&search=...
app.get('/api/transactions', (req, res) => {
  const db = getDb();
  try {
    const { page, limit, status, search } = req.query;

    let query = 'SELECT * FROM transactions';
    let countQuery = 'SELECT COUNT(*) as total FROM transactions';
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    if (search) {
      conditions.push('(CAST(id AS TEXT) LIKE ? OR CAST(user_id AS TEXT) LIKE ? OR status LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      const where = ' WHERE ' + conditions.join(' AND ');
      query += where;
      countQuery += where;
    }

    query += ' ORDER BY date DESC';

    // If pagination params provided, paginate; otherwise return ALL (for Task 1)
    if (page && limit) {
      const p = parseInt(page, 10);
      const l = parseInt(limit, 10);
      const offset = (p - 1) * l;
      const total = db.prepare(countQuery).get(...params).total;
      query += ' LIMIT ? OFFSET ?';
      const rows = db.prepare(query).all(...params, l, offset);
      res.json({ data: rows, total, page: p, limit: l });
    } else {
      // Return all 10,000 rows — intentionally unoptimized for Task 1
      const rows = db.prepare(query).all(...params);
      res.json({ data: rows, total: rows.length });
    }
  } finally {
    db.close();
  }
});

// ─── GET /api/stats ───
// Returns mock aggregate statistics for the dashboard
app.get('/api/stats', (req, res) => {
  const db = getDb();
  try {
    const totalRow = db.prepare('SELECT COUNT(*) as count, SUM(amount) as sum FROM transactions').get();
    const byStatus = db.prepare(
      'SELECT status, COUNT(*) as count, SUM(amount) as sum FROM transactions GROUP BY status'
    ).all();
    const topUsers = db.prepare(
      'SELECT user_id, COUNT(*) as txn_count, SUM(amount) as total_spent FROM transactions GROUP BY user_id ORDER BY total_spent DESC LIMIT 10'
    ).all();
    const monthlyTrend = db.prepare(
      "SELECT strftime('%Y-%m', date) as month, COUNT(*) as count, SUM(amount) as sum FROM transactions GROUP BY month ORDER BY month"
    ).all();

    res.json({
      totalTransactions: totalRow.count,
      totalRevenue: +totalRow.sum.toFixed(2),
      byStatus,
      topUsers,
      monthlyTrend
    });
  } finally {
    db.close();
  }
});

// ─── GET /api/slow-stats ───
// Simulates a slow endpoint (2-second delay) for testing loading states
app.get('/api/slow-stats', (req, res) => {
  setTimeout(() => {
    res.json({
      avgProcessingTime: '2.4s',
      uptime: '99.97%',
      activeUsers: 847,
      errorRate: '0.03%'
    });
  }, 2000);
});

// ─── GET /api/transactions/search?q=... ───
// Search endpoint for Task 4
app.get('/api/transactions/search', (req, res) => {
  const db = getDb();
  try {
    const q = req.query.q || '';
    if (!q) {
      return res.json({ data: [], total: 0 });
    }
    const rows = db.prepare(
      `SELECT * FROM transactions
       WHERE CAST(id AS TEXT) LIKE ? OR CAST(user_id AS TEXT) LIKE ? OR status LIKE ?
       ORDER BY date DESC LIMIT 50`
    ).all(`%${q}%`, `%${q}%`, `%${q}%`);
    res.json({ data: rows, total: rows.length });
  } finally {
    db.close();
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
