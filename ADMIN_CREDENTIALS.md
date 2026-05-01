# Admin Credentials and Setup

## ✅ Default Admin Credentials

**Username:** `admin`  
**Password:** `Admin@12345`

---

## 📋 Required Setup Steps

### Step 1: Create Supabase Tables

Copy and paste this SQL into your Supabase SQL Editor and execute it:

```sql
-- Create admin_credentials table
CREATE TABLE IF NOT EXISTS admin_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin credentials
-- Username: admin
-- Password: Admin@12345 (hashed with SHA256)
INSERT INTO admin_credentials (username, password_hash)
VALUES (
  'admin',
  '77fcdb4619a6f7a5a97ceaf2c95b3a21669a93cfb3d8e93f3c18a1a99e1fccb1'
)
ON CONFLICT (username) DO NOTHING;

-- Enable RLS
ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow read admin_credentials" ON admin_credentials;

-- Create RLS policies
CREATE POLICY "Allow read admin_credentials" ON admin_credentials FOR SELECT USING (true);
```

### Step 2: Access the Admin Panel

1. Go to `http://localhost:3000/admin` (or your deployed URL + `/admin`)
2. Login with:
   - **Username:** `admin`
   - **Password:** `Admin@12345`

---

## 🔑 Key Features

✅ **Login Only** - No more registration option, preventing unauthorized admin accounts  
✅ **Session-Based Auth** - Admin login persists during the session  
✅ **Secure** - Passwords are SHA256 hashed (upgrade to bcrypt in production)

---

## 🔐 Changing Admin Password

To change the admin password:

1. Generate a SHA256 hash of your new password at: https://www.tools.ioxio.com/php-hash-generator
2. Run this SQL in Supabase:

```sql
UPDATE admin_credentials 
SET password_hash = 'YOUR_NEW_SHA256_HASH_HERE'
WHERE username = 'admin';
```

---

## 📝 How the System Works

1. **Admin Login**: Admin enters credentials → API checks against Supabase  
2. **Session Management**: On successful login, username stored in sessionStorage  
3. **Automated Payments**: All deposits are handled automatically via LG Pay Gateway, meaning no manual scanner updates are required.

---

## 🚀 Files Modified/Created

- ✅ `/app/admin/page.tsx` - New login-only admin panel
- ✅ `/app/api/admin/auth/route.ts` - New authentication API endpoint
- ✅ `/ADMIN_SETUP.md` - Setup guide
- ✅ `/ADMIN_CREDENTIALS.md` - This file

---

## ⚠️ Important Notes

- The old registration functionality has been completely removed
- SessionStorage is used (session expires when browser closes)
- The first time you run the SQL, it creates the tables and inserts default credentials
- In production, consider using bcrypt instead of SHA256 for password hashing
