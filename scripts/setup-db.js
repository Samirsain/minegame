#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Hash password using simple method (in production use bcrypt)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function setupDatabase() {
  try {
    console.log('Setting up database tables...');

    // Create admin_credentials table
    const { error: adminError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS admin_credentials (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `
    }).catch(() => ({ error: { message: 'RPC not available' } }));

    // Since RPC might not be available, let's use direct operations
    console.log('Creating admin_credentials table...');
    
    // Check if table exists by trying to query it
    const { data: existingAdmin } = await supabase
      .from('admin_credentials')
      .select('id')
      .limit(1);

    if (!existingAdmin) {
      console.log('Table does not exist, you need to create it manually in Supabase SQL editor');
      console.log('\nRun this SQL in your Supabase SQL editor:');
      console.log(`
CREATE TABLE IF NOT EXISTS admin_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scanner_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upi_id TEXT NOT NULL,
  qr_code TEXT,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_by UUID REFERENCES admin_credentials(id)
);

INSERT INTO admin_credentials (username, password_hash)
VALUES (
  'admin',
  '${hashPassword('Admin@12345')}'
)
ON CONFLICT (username) DO NOTHING;

INSERT INTO scanner_config (upi_id)
VALUES ('9479569520@ybl')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE scanner_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow read scanner_config" ON scanner_config;
DROP POLICY IF EXISTS "Allow read admin_credentials" ON admin_credentials;

CREATE POLICY "Allow read scanner_config" ON scanner_config FOR SELECT USING (true);
CREATE POLICY "Allow read admin_credentials" ON admin_credentials FOR SELECT USING (true);
      `);
    } else {
      console.log('Tables already exist!');
    }

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

setupDatabase();
