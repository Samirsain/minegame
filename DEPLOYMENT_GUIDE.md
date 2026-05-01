# Deployment & Production Setup Guide

## Current Implementation

The system currently uses in-memory storage for scanner configuration. This works great for:
- Development and testing
- Single server deployments
- Demo purposes

## Production Deployment

For production environments with multiple server instances or auto-scaling, you should use a persistent database.

### Option 1: Supabase (Recommended)

Supabase provides a free PostgreSQL database perfect for this use case.

#### Setup Steps

1. **Create Supabase Project**
   - Go to https://supabase.com
   - Create a new project
   - Note the API URL and API Key

2. **Create Database Table**

```sql
-- Create scanner_config table
CREATE TABLE scanner_config (
  id SERIAL PRIMARY KEY,
  upi_id VARCHAR(255) NOT NULL,
  qr_code TEXT,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert default config
INSERT INTO scanner_config (upi_id, qr_code) 
VALUES ('9479569520@ybl', '');

-- Enable Row Level Security (optional)
ALTER TABLE scanner_config ENABLE ROW LEVEL SECURITY;

-- Create policy for admin access
CREATE POLICY "Allow all access for now" ON scanner_config
  FOR ALL USING (true);
```

3. **Set Environment Variables**

Add to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key
```

4. **Update API Route**

Replace `/app/api/scanner/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

export async function GET(request: NextRequest) {
  try {
    const { data, error } = await supabase
      .from('scanner_config')
      .select('*')
      .single()

    if (error) throw error

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch scanner config' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!body.upi_id) {
      return NextResponse.json(
        { error: 'UPI ID is required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('scanner_config')
      .update({
        upi_id: body.upi_id,
        qr_code: body.qr_code || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', 1)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(
      {
        success: true,
        message: 'Scanner config updated',
        config: data
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update scanner config' },
      { status: 500 }
    )
  }
}
```

### Option 2: Firebase Realtime Database

1. **Create Firebase Project**
   - Go to https://firebase.google.com
   - Create new project

2. **Set Up Realtime Database**
   - Create a database in "us-central1"
   - Set rules to allow authenticated access

3. **Update API Route**

```typescript
import { initializeApp, cert } from 'firebase-admin/app'
import { getDatabase } from 'firebase-admin/database'
import { NextRequest, NextResponse } from 'next/server'

const serviceAccount = JSON.parse(
  process.env.FIREBASE_SERVICE_KEY || '{}'
)

const app = initializeApp({
  credential: cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DB_URL
})

const db = getDatabase(app)

export async function GET(request: NextRequest) {
  try {
    const ref = db.ref('scanner_config')
    const snapshot = await ref.get()
    const data = snapshot.val()

    return NextResponse.json(data || {
      upiId: '9479569520@ybl',
      qrCode: ''
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const ref = db.ref('scanner_config')
    
    await ref.set({
      upiId: body.upiId,
      qrCode: body.qrCode || '',
      lastUpdated: new Date().toISOString()
    })

    const data = (await ref.get()).val()
    return NextResponse.json({ success: true, config: data })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
```

### Option 3: MongoDB + Mongoose

1. **Create MongoDB Atlas Cluster**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create cluster
   - Get connection string

2. **Install Dependencies**

```bash
npm install mongoose
```

3. **Create Model**

```typescript
// lib/models/scanner.ts
import mongoose from 'mongoose'

const scannerSchema = new mongoose.Schema({
  upiId: { type: String, required: true },
  qrCode: { type: String },
  lastUpdated: { type: Date, default: Date.now }
})

export const Scanner = mongoose.model('Scanner', scannerSchema)
```

4. **Update API Route**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { Scanner } from '@/lib/models/scanner'

const MONGO_URI = process.env.MONGODB_URI!

async function connectDB() {
  if (mongoose.connection.readyState === 1) return
  await mongoose.connect(MONGO_URI)
}

export async function GET(request: NextRequest) {
  try {
    await connectDB()
    const config = await Scanner.findOne()

    return NextResponse.json(config || {
      upiId: '9479569520@ybl',
      qrCode: ''
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const body = await request.json()

    let config = await Scanner.findOne()
    if (!config) {
      config = new Scanner()
    }

    config.upiId = body.upiId
    config.qrCode = body.qrCode || ''
    config.lastUpdated = new Date()

    await config.save()

    return NextResponse.json({ success: true, config })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
```

## Deployment to Vercel

1. **Push Code to GitHub**

```bash
git add .
git commit -m "Add scanner config system"
git push origin main
```

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Import your repository

3. **Add Environment Variables**
   - In Vercel dashboard, go to Settings → Environment Variables
   - Add your database credentials
   - Example for Supabase:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
     SUPABASE_SERVICE_KEY=your_key
     ```

4. **Deploy**
   - Click "Deploy"
   - Vercel will build and deploy automatically

## Database Backup & Maintenance

### Supabase Backups

Supabase automatically backs up your data:
- Daily backups retained for 30 days
- Weekly backups retained for 3 months
- Go to Project Settings → Backups to manage

### MongoDB Backups

- Enable automated backups in Atlas console
- Backups stored for 35 days by default
- Download backups anytime from Atlas

### Firebase Backups

- Use Firebase console to export data
- Periodic manual exports recommended
- Download JSON snapshot of database

## Monitoring & Logging

### Check API Performance

```bash
# View Vercel logs
vercel logs
```

### Database Monitoring

**Supabase:**
- Dashboard shows real-time metrics
- Monitor under Project Settings → Usage

**MongoDB:**
- Atlas console shows operation statistics
- Alerts available for unusual activity

**Firebase:**
- Realtime Database panel shows live statistics
- Set up alerts in Cloud Monitoring

## Security Best Practices

1. **Restrict API Access**

```typescript
// Add authentication to your API
export async function POST(request: NextRequest) {
  const auth = request.headers.get('Authorization')
  if (!auth || auth !== `Bearer ${process.env.API_SECRET_KEY}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // ... rest of code
}
```

2. **Rate Limiting**

```bash
npm install @vercel/examples-api-routes-rate-limit
```

3. **Input Validation**

```typescript
import { z } from 'zod'

const ScannerSchema = z.object({
  upiId: z.string().email().or(z.string().regex(/^[\w.-]+@[\w.-]+$/)),
  qrCode: z.string().optional()
})
```

4. **HTTPS & SSL**
   - Vercel provides free SSL certificates
   - Enabled by default

## Scaling Considerations

### High Traffic

- Use a CDN (Vercel Edge Network included)
- Cache API responses when safe
- Consider Redis for session storage

### Multiple Regions

- Supabase supports regional databases
- MongoDB Atlas has global clusters
- Firebase uses Google's global infrastructure

### Database Size

- Current implementation: minimal data
- Can easily handle millions of users
- Optimize indexes as needed

## Migration Path

If switching databases later:

1. **Export Current Data**

```typescript
// Create migration script
const config = await fetch('/api/scanner').then(r => r.json())
console.log(JSON.stringify(config))
```

2. **Import to New Database**
   - Use database-specific import tools
   - Verify all data transferred correctly

3. **Update API Routes**
   - Replace database connection code
   - Test thoroughly before switching

## Troubleshooting Production

### Settings Not Syncing

1. Check database connection
2. Verify environment variables
3. Check API response in browser DevTools
4. Look at server logs for errors

### High Latency

1. Check database query performance
2. Add caching layer if needed
3. Optimize image uploads (QR codes)

### Data Corruption

1. Restore from database backup
2. Verify data integrity
3. Check for concurrent write issues

## Support & Resources

- Supabase Docs: https://supabase.com/docs
- Firebase Docs: https://firebase.google.com/docs
- MongoDB Docs: https://docs.mongodb.com
- Vercel Docs: https://vercel.com/docs
