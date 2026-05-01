# Scanner & UPI Configuration System

## Overview

This document explains how the scanner and UPI payment system works across all users and browsers.

## Architecture

### API Endpoint: `/api/scanner`

The scanner configuration is managed through a centralized API endpoint that stores and retrieves:
- **UPI ID**: The payment address for receiving deposits
- **QR Code**: Custom QR code image (optional)
- **Last Updated**: Timestamp of the last configuration change

### How It Works

1. **Admin Updates Scanner Settings**
   - Admin logs into the admin panel (`/admin`)
   - Changes the UPI ID or uploads a custom QR code
   - Clicks "Save Scanner Settings"

2. **Configuration is Saved**
   - Changes are sent to `/api/scanner` endpoint via POST request
   - Server updates the in-memory configuration
   - Changes are also synced to localStorage as a fallback

3. **Users Retrieve Latest Settings**
   - When users access the deposit page, they fetch the latest scanner config
   - The `useScannerConfig` hook automatically polls for updates every 30 seconds
   - Settings are cached locally but always verified with the server first

4. **Cross-Browser & Cross-Device Support**
   - Since the config is stored on the server (API), all users see the same settings
   - Works in all browsers: Chrome, Firefox, Safari, Facebook Browser, etc.
   - No browser-specific storage limitations

## Implementation Details

### API Response Format

```json
{
  "upiId": "merchant@bank",
  "qrCode": "data:image/png;base64,...",
  "lastUpdated": "2024-04-11T10:30:00Z"
}
```

### Cache Headers

The system uses explicit no-cache headers to ensure fresh data:
```
Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate
Pragma: no-cache
Expires: 0
```

### Fallback Strategy

If the API is temporarily unavailable:
1. The system falls back to localStorage
2. Users can still complete payments with the last known configuration
3. Settings are automatically synced when the API comes back online

## Usage in Components

### Using the Hook

```typescript
import { useScannerConfig } from '@/hooks/use-scanner-config'

function MyComponent() {
  const { upiId, qrCode, loading, error } = useScannerConfig()
  
  return (
    <div>
      <p>UPI: {upiId}</p>
      {qrCode && <img src={qrCode} alt="QR Code" />}
    </div>
  )
}
```

### Direct API Usage

```typescript
// Fetch current config
const response = await fetch('/api/scanner', {
  cache: 'no-store',
  headers: {
    'Cache-Control': 'no-cache, no-store, must-revalidate'
  }
})
const config = await response.json()

// Update config
const response = await fetch('/api/scanner', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    upiId: 'new@upi',
    qrCode: 'data:image/...'
  })
})
```

## Facebook Browser Compatibility

The system includes:
- Proper Open Graph (OG) meta tags for Facebook sharing
- Twitter Card support
- Apple Web App meta tags
- Responsive viewport configuration

Meta tags ensure the site displays correctly when shared on Facebook:

```html
<meta property="og:title" content="AREA025 - Premium 3D Gaming" />
<meta property="og:description" content="Experience ultra-smooth 3D gaming..." />
<meta property="og:image" content="/icon-dark-32x32.png" />
<meta property="og:url" content="https://area025.vercel.app" />
```

## Production Database Setup

For production environments, replace the in-memory store with a real database:

### Using Supabase

```typescript
// app/api/scanner/route.ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!)

export async function GET(request: NextRequest) {
  const { data, error } = await supabase
    .from('scanner_config')
    .select('*')
    .single()
  
  if (error) throw error
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { data, error } = await supabase
    .from('scanner_config')
    .update(body)
    .select()
    .single()
  
  if (error) throw error
  return NextResponse.json(data)
}
```

## Testing

To test the scanner and UPI system:

1. **Start Admin Panel**
   - Navigate to `/admin`
   - Register admin account (if first time)
   - Login with credentials

2. **Update Scanner Settings**
   - Change UPI ID (e.g., `testmerchant@bank`)
   - Upload a test QR code (optional)
   - Click "Save Scanner Settings"

3. **Test User Deposit**
   - Open a new browser/incognito window
   - Navigate to `/wallet/deposit`
   - Select a deposit amount
   - Verify the UPI and QR code match what admin set

4. **Cross-Browser Test**
   - Open the site in different browsers
   - Clear browser cache
   - Verify all browsers show the same UPI and QR code

## Monitoring

Check the browser console for debug logs:
- `[v0] Failed to fetch scanner config:` - API fetch error
- `[v0] Error saving scanner config:` - API save error

## Troubleshooting

### Settings Not Updating Across Browsers

1. Clear browser cache: Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)
2. Check Network tab in browser DevTools to verify API calls
3. Ensure the API endpoint is accessible: Check `/api/scanner` response

### QR Code Not Displaying

1. Ensure image file size is reasonable (< 1MB)
2. Supported formats: PNG, JPG, WebP, SVG
3. Check browser console for CORS or loading errors

### Facebook Browser Issues

1. Verify Open Graph meta tags are present
2. Clear Facebook app cache
3. Test in Facebook's debugger: https://developers.facebook.com/tools/debug/

## Security Notes

- The API should be protected with authentication in production
- Consider rate limiting to prevent abuse
- Store sensitive data (credentials) in environment variables
- Use HTTPS in production
- Add input validation for UPI IDs and image uploads
