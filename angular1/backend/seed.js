const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'analytics.db');

function seed() {
  const db = new Database(DB_PATH);

  db.exec(`DROP TABLE IF EXISTS transactions`);

  db.exec(`
    CREATE TABLE transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT NOT NULL,
      user_id INTEGER NOT NULL
    )
  `);

  const statuses = ['completed', 'pending', 'failed', 'refunded'];
  const insert = db.prepare(
    'INSERT INTO transactions (date, amount, status, user_id) VALUES (?, ?, ?, ?)'
  );

  const insertMany = db.transaction((count) => {
    for (let i = 0; i < count; i++) {
      const date = randomDate(new Date(2023, 0, 1), new Date(2025, 11, 31));
      const amount = +(Math.random() * 5000 + 1).toFixed(2);
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const userId = Math.floor(Math.random() * 200) + 1;
      insert.run(date, amount, status, userId);
    }
  });

  console.log('Seeding 10,000 transactions...');
  insertMany(10000);
  console.log('Done! Database created at', DB_PATH);

  db.close();
}

function randomDate(start, end) {
  const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return d.toISOString().split('T')[0];
}

seed();
