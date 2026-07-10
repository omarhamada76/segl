import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { mkdirSync, existsSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = join(__dirname, '..', 'data')
const masterDbPath = join(dataDir, 'master.sqlite')

let masterDb

export function getMasterDb() {
  if (masterDb) return masterDb
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true })
  masterDb = new Database(masterDbPath)
  masterDb.pragma('journal_mode = WAL')
  masterDb.pragma('foreign_keys = ON')
  initMasterDb(masterDb)
  return masterDb
}

function initMasterDb(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tenants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      subdomain TEXT UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT,
      role TEXT NOT NULL DEFAULT 'admin',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `)
}

export function findUserByEmail(email) {
  const db = getMasterDb()
  const row = db.prepare(`
    SELECT u.*, t.name as tenant_name 
    FROM users u 
    JOIN tenants t ON u.tenant_id = t.id 
    WHERE lower(u.email) = lower(?)
  `).get(email)
  return row ? {
    id: row.id,
    tenant_id: row.tenant_id,
    tenant_name: row.tenant_name,
    email: row.email,
    password_hash: row.password_hash,
    display_name: row.display_name,
    role: row.role,
    is_active: !!row.is_active,
  } : null
}

export function findUserById(id) {
  const db = getMasterDb()
  const row = db.prepare(`
    SELECT u.*, t.name as tenant_name 
    FROM users u 
    JOIN tenants t ON u.tenant_id = t.id 
    WHERE u.id = ?
  `).get(id)
  return row ? {
    id: row.id,
    tenant_id: row.tenant_id,
    tenant_name: row.tenant_name,
    email: row.email,
    display_name: row.display_name,
    role: row.role,
    is_active: !!row.is_active,
  } : null
}

export function createTenant(businessName, email, passwordHash, displayName) {
  const db = getMasterDb()
  const now = new Date().toISOString()
  
  const insertTenant = db.prepare(`
    INSERT INTO tenants (name, subdomain, created_at)
    VALUES (?, ?, ?)
  `)
  
  const insertUser = db.prepare(`
    INSERT INTO users (tenant_id, email, password_hash, display_name, role, created_at)
    VALUES (?, ?, ?, ?, 'super_admin', ?)
  `)
  
  let result
  db.transaction(() => {
    // Subdomain slug from name
    const subdomain = businessName.toLowerCase().replace(/[^a-z0-9]/g, '-') || `tenant-${Date.now()}`
    const tenantInfo = insertTenant.run(businessName, subdomain, now)
    const tenantId = tenantInfo.lastInsertRowid
    
    const userInfo = insertUser.run(tenantId, email, passwordHash, displayName, now)
    const userId = userInfo.lastInsertRowid
    
    result = {
      tenantId,
      userId,
      businessName,
      email,
      displayName,
    }
  })()
  
  return result
}
