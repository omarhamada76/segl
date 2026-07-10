CREATE TABLE IF NOT EXISTS crm_deals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  deal_name TEXT NOT NULL,
  value REAL NOT NULL,
  phone TEXT,
  stage TEXT NOT NULL DEFAULT 'lead',
  created_at TEXT NOT NULL
);
