/**
 * DDL schema queries for isolated tenant tables in PostgreSQL.
 * Used when registering a new tenant to bootstrap their private schema.
 */
export const TENANT_DDL_QUERIES = [
  // 1. warehouses
  `CREATE TABLE IF NOT EXISTS warehouses (
    id SERIAL PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL
  )`,

  // 2. categories
  `CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name_ar TEXT NOT NULL
  )`,

  // 3. products
  `CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    company TEXT,
    category TEXT,
    barcode TEXT,
    purchase_price NUMERIC DEFAULT 0,
    selling_price NUMERIC DEFAULT 0,
    alert_level INTEGER DEFAULT 0,
    alert_level_kg NUMERIC,
    expiry_date DATE,
    image_url TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    unit_type TEXT DEFAULT 'piece'::text NOT NULL,
    bag_weight_kg NUMERIC
  )`,

  // 4. product_warehouse_stock
  `CREATE TABLE IF NOT EXISTS product_warehouse_stock (
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    quantity NUMERIC DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    PRIMARY KEY (product_id, warehouse_id)
  )`,

  // 5. product_batches
  `CREATE TABLE IF NOT EXISTS product_batches (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    quantity INTEGER DEFAULT 0,
    purchase_price NUMERIC DEFAULT 0,
    selling_price NUMERIC DEFAULT 0,
    expiry_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    unit_type TEXT DEFAULT 'piece'::text NOT NULL,
    bag_count INTEGER,
    kg_per_bag NUMERIC,
    kg_remaining NUMERIC,
    source TEXT
  )`,

  // 6. bag_instances
  `CREATE TABLE IF NOT EXISTS bag_instances (
    id SERIAL PRIMARY KEY,
    batch_id INTEGER NOT NULL REFERENCES product_batches(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    bag_number INTEGER NOT NULL,
    kg_total NUMERIC NOT NULL,
    kg_remaining NUMERIC NOT NULL,
    status TEXT NOT NULL,
    expiry_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 7. clients
  `CREATE TABLE IF NOT EXISTS clients (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    location TEXT,
    initial_debt NUMERIC DEFAULT 0,
    last_visit DATE,
    total_profit NUMERIC DEFAULT 0,
    favorite BOOLEAN DEFAULT false NOT NULL,
    pinned BOOLEAN DEFAULT false NOT NULL,
    pinned_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    credit_limit NUMERIC
  )`,

  // 8. barns
  `CREATE TABLE IF NOT EXISTS barns (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    initial_debt NUMERIC DEFAULT 0,
    total_invoices INTEGER DEFAULT 0,
    total_profit NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 9. suppliers
  `CREATE TABLE IF NOT EXISTS suppliers (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL
  )`,

  // 10. client_billing_cycles
  `CREATE TABLE IF NOT EXISTS client_billing_cycles (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE,
    status TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 11. barn_billing_cycles
  `CREATE TABLE IF NOT EXISTS barn_billing_cycles (
    id SERIAL PRIMARY KEY,
    barn_id INTEGER NOT NULL REFERENCES barns(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE,
    status TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 12. invoices
  `CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    barn_id INTEGER REFERENCES barns(id) ON DELETE SET NULL,
    warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE SET NULL,
    total_amount NUMERIC DEFAULT 0,
    profit NUMERIC DEFAULT 0,
    is_paid BOOLEAN DEFAULT false NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    discount_amount NUMERIC DEFAULT 0,
    is_cancelled BOOLEAN DEFAULT false NOT NULL,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    billing_cycle_id INTEGER
  )`,

  // 13. invoice_items
  `CREATE TABLE IF NOT EXISTS invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity NUMERIC NOT NULL,
    unit_price NUMERIC NOT NULL,
    total_price NUMERIC NOT NULL,
    profit NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    kg_weight NUMERIC,
    unit_type TEXT DEFAULT 'piece'::text NOT NULL
  )`,

  // 14. payments
  `CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    barn_id INTEGER REFERENCES barns(id) ON DELETE SET NULL,
    amount NUMERIC NOT NULL,
    payment_method TEXT NOT NULL,
    notes TEXT,
    payment_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    invoice_id INTEGER REFERENCES invoices(id) ON DELETE SET NULL,
    wallet_id INTEGER,
    billing_cycle_id INTEGER
  )`,

  // 15. safe_transactions
  `CREATE TABLE IF NOT EXISTS safe_transactions (
    id SERIAL PRIMARY KEY,
    type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    notes TEXT,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    invoice_id INTEGER REFERENCES invoices(id) ON DELETE SET NULL,
    payment_id INTEGER REFERENCES payments(id) ON DELETE SET NULL,
    wallet_transaction_id INTEGER
  )`,

  // 16. digital_wallets
  `CREATE TABLE IF NOT EXISTS digital_wallets (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    balance NUMERIC DEFAULT 0,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 17. wallet_transactions
  `CREATE TABLE IF NOT EXISTS wallet_transactions (
    id SERIAL PRIMARY KEY,
    wallet_id INTEGER NOT NULL REFERENCES digital_wallets(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    notes TEXT,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    invoice_id INTEGER REFERENCES invoices(id) ON DELETE SET NULL,
    payment_id INTEGER REFERENCES payments(id) ON DELETE SET NULL
  )`,

  // 18. supplier_purchases
  `CREATE TABLE IF NOT EXISTS supplier_purchases (
    id SERIAL PRIMARY KEY,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    total_amount NUMERIC DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 19. supplier_purchase_items
  `CREATE TABLE IF NOT EXISTS supplier_purchase_items (
    id SERIAL PRIMARY KEY,
    supplier_purchase_id INTEGER NOT NULL REFERENCES supplier_purchases(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity NUMERIC NOT NULL,
    unit_price NUMERIC NOT NULL,
    total_price NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    expiry_date DATE
  )`,

  // 20. supplier_payments
  `CREATE TABLE IF NOT EXISTS supplier_payments (
    id SERIAL PRIMARY KEY,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL,
    notes TEXT,
    payment_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 21. return_documents
  `CREATE TABLE IF NOT EXISTS return_documents (
    id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    barn_id INTEGER REFERENCES barns(id) ON DELETE SET NULL,
    total_amount NUMERIC DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 22. return_items
  `CREATE TABLE IF NOT EXISTS return_items (
    id SERIAL PRIMARY KEY,
    return_document_id INTEGER NOT NULL REFERENCES return_documents(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity NUMERIC NOT NULL,
    unit_price NUMERIC NOT NULL,
    total_price NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE SET NULL,
    unit_type TEXT DEFAULT 'piece'::text NOT NULL
  )`,

  // 23. settings
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  )`,

  // 24. crm_deals
  `CREATE TABLE IF NOT EXISTS crm_deals (
    id SERIAL PRIMARY KEY,
    client_name TEXT NOT NULL,
    deal_name TEXT NOT NULL,
    value NUMERIC NOT NULL,
    phone TEXT,
    stage TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,

  // 25. hr_employees
  `CREATE TABLE IF NOT EXISTS hr_employees (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    base_salary NUMERIC NOT NULL,
    phone TEXT,
    hired_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'::text
  )`,

  // 26. hr_payroll_sheets
  `CREATE TABLE IF NOT EXISTS hr_payroll_sheets (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
    period TEXT NOT NULL,
    allowances NUMERIC DEFAULT 0 NOT NULL,
    deductions NUMERIC DEFAULT 0 NOT NULL,
    net_salary NUMERIC NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft'::text,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  )`,

  // 27. invoice_item_batches
  `CREATE TABLE IF NOT EXISTS invoice_item_batches (
    id SERIAL PRIMARY KEY,
    invoice_item_id INTEGER NOT NULL REFERENCES invoice_items(id) ON DELETE CASCADE,
    batch_id INTEGER NOT NULL REFERENCES product_batches(id) ON DELETE CASCADE,
    quantity NUMERIC NOT NULL
  )`,

  // 28. invoice_item_bags
  `CREATE TABLE IF NOT EXISTS invoice_item_bags (
    id SERIAL PRIMARY KEY,
    invoice_item_id INTEGER NOT NULL REFERENCES invoice_items(id) ON DELETE CASCADE,
    bag_id INTEGER NOT NULL REFERENCES bag_instances(id) ON DELETE CASCADE,
    kg_weight NUMERIC NOT NULL
  )`
];

/** Run the schema creation within a single connection from the pool */
export async function bootstrapTenantSchema(pool: any, tenantId: string) {
  const schemaName = `tenant_${tenantId}`;
  const client = await pool.connect();
  try {
    // 1. Create the schema
    await client.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`);
    
    // 2. Set search path temporarily for this connection
    await client.query(`SET search_path TO ${schemaName}`);
    
    // 3. Create all tables inside the schema
    for (const sql of TENANT_DDL_QUERIES) {
      await client.query(sql);
    }
    
    // 4. Pre-populate default warehouse inside the new tenant schema
    await client.query(`
      INSERT INTO warehouses (id, name_ar, name_en, is_active)
      VALUES (1, 'المخزن الرئيسي', 'Main Warehouse', true)
      ON CONFLICT (id) DO NOTHING
    `);
  } finally {
    client.release();
  }
}
